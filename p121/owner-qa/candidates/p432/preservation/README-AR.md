# الإغلاق البرمجي للتلاوة بعد V719 (P432)

هذا المرجع **خاص بإصدار تطبيق V719**، لا يغير بيان OTA الحي (291 / Tilawa 408). التطبيق يضم بيانًا داخليًا موقّعًا بمفاتيح المالك الأصلية، sequence 292 / Tilawa 409، 95 أصلًا. SHA256 البيان: 8f5d436705e801f463c7f622030fb4234e908012722ebf4a93b831fe1a7c8d10. إسقاط الوحدات المحمية: a76cdb295ee76bebac3a48a9c1ff96eed0ad4aedcbd5f4a3b220e2b95b153830.

## الحفاظ عند تطوير قسم مستقل
لا تغيّر وصف وحدة tilawa أو إصدارها أو ملفاتها أو ترتيبها عند تطوير التفسير أو الحفظ أو المكتبة. حافظ أيضًا على وحدات shared/navigation/reciters/updates. هذا فحص إعداد برمجي، وليس نظام توقيع أو قيد موافقة جديدًا. أي تغيير مقصود للتلاوة أو المحرك المشترك يُراجع ويُفحص بشكل مستقل.
من جذر المستودع:
```sh
python3 -m unittest discover -s p121/owner-qa/candidates/p432/preservation -p 'test_preserve.py'
python3 p121/owner-qa/candidates/p432/preservation/preserve.py --asset-root p121/owner-qa --check p121/owner-qa/candidates/p432/release.json
# عند تطوير وحدة مستقلة: المرجع الداخلي 292 وليس OTA291 الأقدم.
python3 p121/owner-qa/candidates/p432/preservation/preserve.py --asset-root p121/owner-qa --check p121/owner-qa/candidates/p432/release.json --changes /path/independent-changes.json > /path/unsigned-candidate.json
```
استخدم رقمًا تراكميًا أكبر من 292 (مثل 293) عند إصدار التحديث التالي بعد موافقة النشر المعتادة وفحص توافق V719 وأجهزة الإصدار السابق. لا تستبدل release.json الحي بهذه النسخة لمجرد إضافة ملفات التحضير. مرجع P431/OTA291 يبقى محفوظًا.

التحقق: 9/9 فحوص رفض تعديل الإصدارات/الأصول/الترتيب المشترك؛ فحص البيان الداخلي الموقّع V719 و95 أصلًا مطابقًا؛ تم تجميع مرشح تفسير تجريبي 293 غير منشور مع بقاء وصف التلاوة كاملًا. لا يوقع ولا ينشر السكربت شيئًا.
