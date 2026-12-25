#!/usr/bin/env python3
"""Offline one-time approval for the exact P431 freeze guard, no network or stored password."""
import base64, getpass, hashlib, json, sys, zipfile
from datetime import datetime, timezone, timedelta
from pathlib import Path
from cryptography.hazmat.primitives import serialization
REQUEST = json.loads('{\n  "scope": {\n    "protocol": "basair-tilawa-unlock-v1",\n    "lock_id": "BASAIR-TILAWA-QA050-OWNER-LOCK-20261109",\n    "base_commit": "615176538cede5805dbdd550b6db1c067ded657d",\n    "protected_diff_sha256": "a4aa505915d2bae43500e225903ba2cfaf9be98260204072bc6581424f076394",\n    "protected_files": [\n      ".github/CODEOWNERS",\n      "ci/test_tilawa_lock_guard.py",\n      "ci/tilawa_closure_p431.json",\n      "ci/tilawa_lock_guard.py",\n      "ci/tilawa_p431_CLOSURE.md"\n    ]\n  },\n  "head": "d5173f62b0829f829368d608ec3620c353ae208a",\n  "records": [\n    {\n      "path": ".github/CODEOWNERS",\n      "before": "69bb26ea828217c86e7cd552a365c0f0592c4d1a3b02c38cb7a459cc2fc9ae46",\n      "after": "6767520b287d5b4cc80b4b67711ae4c6f600445912e329cef4591171e539ae60"\n    },\n    {\n      "path": "ci/test_tilawa_lock_guard.py",\n      "before": "2d465e6cf7ec94cb6114bcbe8e26a1bf19015af0dea03ad565ed96c03687b953",\n      "after": "f94dbda437dcee3d2571a573180038aa8ae950c6326482546477c164e784a900"\n    },\n    {\n      "path": "ci/tilawa_closure_p431.json",\n      "before": null,\n      "after": "fe2e69ecec24c424b56e3f4463d79f1b49d8b00d18851acb82bd0229df1b9f2b"\n    },\n    {\n      "path": "ci/tilawa_lock_guard.py",\n      "before": "96e82841906a46a6204412e1e5cdfcd021e72771a1cbe38b98c0d15be648d773",\n      "after": "0cbf19d9fcc1f1118b3f06761f0bdc3f23c48f33f684c8e7e9441b5b696082ec"\n    },\n    {\n      "path": "ci/tilawa_p431_CLOSURE.md",\n      "before": null,\n      "after": "787fa151e1367e407c09b08f37fecfa604ecbe7a0dd7b1fdbce435137fb032fc"\n    }\n  ]\n}\n')
EXPECTED_PUBLIC_DER = base64.b64decode("MCowBQYDK2VwAyEAIrqIkV0UFouRnVcniULdlKghiFSnTFLFlnxwJOdIgKI=")
def canon(o):
    return json.dumps(o, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
def main():
    scope=REQUEST["scope"]
    assert hashlib.sha256(canon(REQUEST["records"])).hexdigest()==scope["protected_diff_sha256"]
    print("P431: one-time owner approval to freeze Tilawa after OTA291")
    print("Base:",scope["base_commit"],"Candidate:",REQUEST["head"])
    print("Protected changes:",*scope["protected_files"],sep="\n  ")
    print("This script never connects to the internet or sends your password or key.")
    if input("Type YES to approve exactly these changes: ").strip()!="YES":
        print("Cancelled"); return
    key_path=Path(input("Path of your QA050 owner-lock encrypted PEM or backup ZIP: ").strip().strip('"')).expanduser()
    if key_path.suffix.lower()==".zip":
        with zipfile.ZipFile(key_path) as z:
            names=[n for n in z.namelist() if n.upper().endswith("ENCRYPTED.PEM")]
            if len(names)!=1: raise ValueError("Choose the encrypted QA050 PEM from your backup manually.")
            encrypted=z.read(names[0])
    else:
        encrypted=key_path.read_bytes()
    password=getpass.getpass("QA050 lock password (hidden): ").encode("utf-8")
    private=serialization.load_pem_private_key(encrypted,password=password)
    del password, encrypted
    public=private.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)
    if public!=EXPECTED_PUBLIC_DER: raise ValueError("Wrong key: QA050 public verifier does not match.")
    now=datetime.now(timezone.utc)
    request={"protocol":scope["protocol"],"reason":"Owner approval: freeze Tilawa's verified OTA291/P431 baseline; install protected guard only","issued_at":now.isoformat(),"expires_at":(now+timedelta(days=7)).isoformat()}
    message=canon({"scope":scope,"request":request})
    sig=private.sign(message)
    private.public_key().verify(sig,message)
    out=Path("BASAIR-P431-OWNER-APPROVAL.json")
    out.write_text(json.dumps({"scope":scope,"request":request,"signature":base64.b64encode(sig).decode()},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Done. Send ONLY",out.resolve(),"to your assistant; never send your password or encrypted/unencrypted key.")
if __name__=="__main__":
    try: main()
    except Exception as exc:
        print("Not signed:",type(exc).__name__,file=sys.stderr);sys.exit(1)
