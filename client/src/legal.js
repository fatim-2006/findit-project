// Legal / ethics pages (bilingual). {email} is replaced with SITE.contactEmail.
// Section body = string, or array of strings (rendered as a bullet list).
export const POLICY_VERSION = '1.0';
export const UPDATED = { en: 'Last updated: 26 November 2026 · Version 1.0', ar: 'آخر تحديث: 26 نوفمبر 2026 · الإصدار 1.0' };

export const LEGAL = {
  privacy: {
    en: { title: 'Privacy Policy', sections: [
      ['1. Who we are', 'FindIt is a campus lost-and-found system built as a graduation project at Umm Al-Qura University. The team behind it is listed on the About page. Contact: {email}.'],
      ['2. What data we collect and why', [
        'Account data: your name, email and a bcrypt-hashed password, to create your account and let you log in.',
        'Reports: the title, description, category, location, date and optional photo you submit, to match lost items with their owners.',
        'Claims: the proof-of-ownership text you write when you claim an item, so an admin can verify the owner.',
        'Consent records: which policies you accepted, the policy version and the date and time, as evidence of your consent.',
        'Session cookie: a signed, httpOnly cookie that keeps you logged in for up to 7 days.',
        'We do not collect your phone number, national ID, precise location or any data for advertising or analytics.']],
      ['3. Who can access your data', [
        'You: everything in the Account page, and you can download it.',
        'Admins: your name, email, reports, claims and consent date, only to run the service (verify claims, remove false or abusive content).',
        'Other visitors: only the content of your reports (including photo and your name as the reporter). Your email, proof-of-ownership text and password are never shown to other users.',
        'We do not sell your data or share it with third parties or advertisers.']],
      ['4. How long we keep it', [
        'Your data is kept for as long as your account exists.',
        'When you delete your account, your profile, reports, claims, consent records and uploaded photos are deleted immediately and permanently.',
        'Accounts that have been inactive for more than 12 months may be reviewed and deleted by an admin.']],
      ['5. How we protect it', [
        'Passwords are hashed with bcrypt and are never stored or shown in plain text.',
        'Sessions use an httpOnly, SameSite cookie (and the Secure flag when the site runs over HTTPS), so scripts in the page cannot read your session.',
        'Admin pages are restricted to admin accounts, and uploaded files are limited to images under 4 MB.']],
      ['6. Your rights', [
        'Access: view your data in the Account page and download a copy (JSON).',
        'Correction: edit your name in the Account page and edit or delete your reports at any time. To change your email, contact us.',
        'Deletion and withdrawal of consent: delete your account from the Account page whenever you want. Deleting the account is how you withdraw your consent.',
        'These rights follow the principles of the Saudi Personal Data Protection Law (PDPL). To ask a question or complain, write to {email}.']],
      ['7. Changes', 'If we change this policy we will update the version and date above, and ask for your consent again when the change is significant.'],
    ] },
    ar: { title: 'سياسة الخصوصية', sections: [
      ['1. من نحن', 'FindIt نظام للمفقودات والمعثورات داخل الجامعة، تم تطويره كمشروع تخرج في جامعة أم القرى. أعضاء الفريق مذكورون في صفحة «عن الموقع». للتواصل: {email}.'],
      ['2. ما البيانات التي نجمعها ولماذا', [
        'بيانات الحساب: اسمك وبريدك الإلكتروني وكلمة مرور مشفّرة بـ bcrypt، لإنشاء حسابك وتسجيل دخولك.',
        'البلاغات: العنوان والوصف والفئة والموقع والتاريخ والصورة الاختيارية، لمطابقة الأغراض المفقودة مع أصحابها.',
        'طلبات الاسترجاع: نص إثبات الملكية الذي تكتبه، ليتمكن الأدمن من التحقق من صاحب الغرض.',
        'سجل الموافقات: السياسات التي وافقت عليها ورقم الإصدار وتاريخ ووقت الموافقة، كدليل على موافقتك.',
        'ملف تعريف الجلسة (Cookie): ملف موقّع من نوع httpOnly يُبقيك مسجلاً للدخول لمدة تصل إلى 7 أيام.',
        'لا نجمع رقم جوالك ولا هويتك الوطنية ولا موقعك الدقيق، ولا نستخدم بياناتك للإعلانات أو التحليلات.']],
      ['3. من يمكنه الوصول إلى بياناتك', [
        'أنت: كل ما في صفحة «حسابي»، ويمكنك تنزيله.',
        'الأدمن: اسمك وبريدك وبلاغاتك وطلباتك وتاريخ موافقتك، وذلك فقط لتشغيل الخدمة (التحقق من الطلبات وحذف المحتوى الكاذب أو المسيء).',
        'بقية الزوار: محتوى بلاغاتك فقط (بما فيه الصورة واسمك كمبلّغ). لا يُعرض بريدك ولا نص إثبات الملكية ولا كلمة مرورك لأي مستخدم آخر.',
        'لا نبيع بياناتك ولا نشاركها مع أطراف خارجية أو معلنين.']],
      ['4. مدة الاحتفاظ بالبيانات', [
        'نحتفظ ببياناتك طالما حسابك موجود.',
        'عند حذف حسابك تُحذف فوراً وبشكل نهائي بيانات الملف الشخصي والبلاغات والطلبات وسجل الموافقات والصور المرفوعة.',
        'الحسابات غير النشطة لأكثر من 12 شهراً قد يراجعها الأدمن ويحذفها.']],
      ['5. كيف نحمي بياناتك', [
        'كلمات المرور مشفّرة بـ bcrypt ولا تُخزَّن ولا تُعرض كنص عادي.',
        'تستخدم الجلسات ملف تعريف httpOnly وSameSite (مع خاصية Secure عند تشغيل الموقع عبر HTTPS)، فلا تستطيع نصوص الصفحة قراءة جلستك.',
        'صفحات الأدمن مقصورة على حسابات الأدمن، والملفات المرفوعة مقصورة على الصور بحجم أقل من 4 ميجابايت.']],
      ['6. حقوقك', [
        'الاطلاع: اعرض بياناتك في صفحة «حسابي» ونزّل نسخة منها (JSON).',
        'التصحيح: عدّل اسمك من صفحة «حسابي»، وعدّل بلاغاتك أو احذفها في أي وقت. لتغيير بريدك تواصل معنا.',
        'الحذف وسحب الموافقة: احذف حسابك من صفحة «حسابي» متى شئت، وحذف الحساب هو طريقة سحب موافقتك.',
        'هذه الحقوق مبنية على مبادئ نظام حماية البيانات الشخصية (PDPL) في المملكة العربية السعودية. لأي استفسار أو شكوى راسلنا على {email}.']],
      ['7. التغييرات', 'عند تعديل هذه السياسة سنحدّث رقم الإصدار والتاريخ أعلاه، ونطلب موافقتك من جديد إذا كان التعديل جوهرياً.'],
    ] },
  },
  terms: {
    en: { title: 'Terms of Service', sections: [
      ['1. Acceptance', 'By creating an account or using FindIt you agree to these terms and to the Privacy Policy. If you do not agree, please do not use the service.'],
      ['2. What the service does', 'FindIt lets people on campus report lost items, post items they found and request the return of an item by giving proof of ownership. An admin reviews every request before an item is marked as returned.'],
      ['3. Your responsibilities', [
        'Give accurate information and keep your password secret.',
        'Only claim items that really belong to you.',
        'Do not post offensive, false or misleading content, personal data of other people, or anything illegal.',
        'Do not try to break, overload or misuse the service or other users’ accounts.']],
      ['4. Content you post', 'You remain responsible for the reports, photos and claims you submit. You allow FindIt to display them to other users for the purpose of returning lost items. Admins may edit or remove content that breaks these terms.'],
      ['5. Verification and handover', 'Admins check proof of ownership, but FindIt cannot guarantee that every claimant is the true owner. Meeting, handover and collection of items take place between the users and campus staff, outside the system.'],
      ['6. Limitation of liability', [
        'FindIt is provided “as is” as a university student project, without any warranty that it will be available, error-free or that a lost item will be found.',
        'The team, the supervisor and the university are not liable for lost, damaged, stolen or wrongly handed-over items, for disputes between users, for content posted by users, or for any loss caused by using or being unable to use the service.',
        'Nothing in these terms limits any right you have under Saudi law.']],
      ['7. Suspension and deletion', 'We may suspend or delete accounts that break these terms. You can delete your own account at any time from the Account page.'],
      ['8. Changes and governing law', 'We may update these terms; the version and date above show the latest one. These terms are governed by the laws of the Kingdom of Saudi Arabia. Questions: {email}.'],
    ] },
    ar: { title: 'شروط الاستخدام', sections: [
      ['1. القبول', 'بإنشاء حساب أو استخدام FindIt فإنك توافق على هذه الشروط وعلى سياسة الخصوصية. إذا لم توافق فنرجو عدم استخدام الخدمة.'],
      ['2. ما تقدمه الخدمة', 'يتيح FindIt لمنسوبي الجامعة الإبلاغ عن أغراضهم المفقودة، وتسجيل الأغراض التي عثروا عليها، وطلب استرجاع غرض بتقديم إثبات الملكية. ويراجع الأدمن كل طلب قبل اعتبار الغرض مُسلَّماً.'],
      ['3. مسؤولياتك', [
        'قدّم معلومات صحيحة وحافظ على سرية كلمة مرورك.',
        'اطلب استرجاع الأغراض التي تخصك فعلاً فقط.',
        'لا تنشر محتوى مسيئاً أو كاذباً أو مضللاً، ولا بيانات شخصية لغيرك، ولا أي شيء مخالف للنظام.',
        'لا تحاول اختراق الخدمة أو إرهاقها أو إساءة استخدامها أو استخدام حسابات الآخرين.']],
      ['4. المحتوى الذي تنشره', 'أنت مسؤول عن البلاغات والصور والطلبات التي ترسلها، وتسمح لـ FindIt بعرضها للمستخدمين الآخرين بغرض إعادة الأغراض المفقودة. ويحق للأدمن تعديل أو حذف المحتوى المخالف لهذه الشروط.'],
      ['5. التحقق والتسليم', 'يتحقق الأدمن من إثبات الملكية، لكن لا يستطيع FindIt ضمان أن كل مقدّم طلب هو المالك الحقيقي. ويتم اللقاء والتسليم والاستلام بين المستخدمين وموظفي الجامعة خارج النظام.'],
      ['6. حدود المسؤولية', [
        'يُقدَّم FindIt «كما هو» كمشروع طلابي جامعي، دون أي ضمان باستمرار توفره أو خلوه من الأخطاء أو العثور على الغرض المفقود.',
        'لا يتحمل فريق المشروع ولا المشرف ولا الجامعة المسؤولية عن الأغراض المفقودة أو التالفة أو المسروقة أو المسلّمة لغير صاحبها، ولا عن النزاعات بين المستخدمين، ولا عن المحتوى الذي ينشره المستخدمون، ولا عن أي خسارة ناتجة عن استخدام الخدمة أو تعذر استخدامها.',
        'لا تُقيّد هذه الشروط أي حق مقرر لك بموجب الأنظمة السعودية.']],
      ['7. الإيقاف والحذف', 'يحق لنا إيقاف أو حذف الحسابات المخالفة لهذه الشروط. ويمكنك حذف حسابك بنفسك في أي وقت من صفحة «حسابي».'],
      ['8. التعديلات والنظام المطبق', 'قد نحدّث هذه الشروط، ويبيّن الإصدار والتاريخ أعلاه آخر نسخة. تخضع هذه الشروط لأنظمة المملكة العربية السعودية. للاستفسار: {email}.'],
    ] },
  },
  consent: {
    en: { title: 'Data Collection Consent', sections: [
      ['What you agree to', 'By ticking the consent box when you register, you agree that FindIt collects and stores your name, email, the reports and claims you submit, and a record of your consent, in order to match lost items with their owners.'],
      ['What we record', 'We save which policies you accepted (Terms of Service, Privacy Policy, Data Collection), the policy version, and the date and time you accepted. You can see these records in your Account page.'],
      ['Your choice', 'Consent is voluntary, but without it we cannot create an account. You can withdraw it at any time by deleting your account from the Account page; your data is then deleted immediately.'],
      ['More details', 'See the Privacy Policy for who can access your data, how long it is kept and your rights.'],
    ] },
    ar: { title: 'الموافقة على جمع البيانات', sections: [
      ['على ماذا توافق', 'بتفعيل مربع الموافقة عند التسجيل فإنك توافق على أن يجمع FindIt ويخزّن اسمك وبريدك والبلاغات والطلبات التي ترسلها وسجلاً بموافقتك، بهدف إيصال الأغراض المفقودة إلى أصحابها.'],
      ['ما الذي نسجله', 'نحفظ السياسات التي وافقت عليها (شروط الاستخدام، سياسة الخصوصية، جمع البيانات)، ورقم إصدارها، وتاريخ ووقت موافقتك. وتجد هذه السجلات في صفحة «حسابي».'],
      ['خيارك', 'الموافقة اختيارية، لكن بدونها لا نستطيع إنشاء حساب لك. ويمكنك سحبها في أي وقت بحذف حسابك من صفحة «حسابي»، وعندها تُحذف بياناتك فوراً.'],
      ['مزيد من التفاصيل', 'راجع سياسة الخصوصية لمعرفة من يصل إلى بياناتك ومدة الاحتفاظ بها وحقوقك.'],
    ] },
  },
  about: {
    en: { title: 'About FindIt',
      intro: 'FindIt is a campus lost-and-found system. Students report lost items, post items they found, and claim items with proof of ownership. Admins review every claim before an item is returned, so belongings reach their real owners through one organized system instead of scattered WhatsApp groups.',
      how: ['Report what you lost or found.', 'Browse and search the reports.', 'Claim an item by describing details only the owner knows.', 'An admin reviews the proof and approves or rejects the claim.'] },
    ar: { title: 'عن موقع FindIt',
      intro: 'FindIt نظام للمفقودات والمعثورات داخل الجامعة. يبلّغ الطلاب عن أغراضهم المفقودة، ويسجلون الأغراض التي عثروا عليها، ويطلبون استرجاعها مع إثبات الملكية. ويراجع الأدمن كل طلب قبل تسليم الغرض، لتصل الأغراض إلى أصحابها الحقيقيين عبر نظام منظم بدل مجموعات الواتساب المتفرقة.',
      how: ['بلّغ عن غرضك المفقود أو الذي عثرت عليه.', 'تصفح البلاغات وابحث فيها.', 'اطلب استرجاع الغرض بذكر تفاصيل لا يعرفها إلا صاحبه.', 'يراجع الأدمن الإثبات ويقبل الطلب أو يرفضه.'] },
  },
};
