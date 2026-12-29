/* ============================================================
   MCS SHARED APP INFRASTRUCTURE v2.1
   Complete unified build. Exposes window.MCS + top-level globals.
   Loaded synchronously in <head>, before page inline scripts.
   ============================================================ */
(function (global) {
    'use strict';

    /* ---------- STORE ---------- */
    const store = {
        get(key, fallback) {
            try { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw); }
            catch { return fallback; }
        },
        set(key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); return true; }
            catch (e) { console.error('store.set:', e); return false; }
        },
        push(key, item) {
            const arr = this.get(key, []);
            arr.push(item);
            this.set(key, arr);
            return arr;
        },
        remove(key) { try { localStorage.removeItem(key); } catch {} }
    };

    function deepClone(o) { return JSON.parse(JSON.stringify(o)); }

    /* ---------- KEY REGISTRY ---------- */
    const MCS_KEYS = {
        // Admin
        adminSession: 'mcs:admin:session',
        adminAudit:   'mcs:admin:audit',
        // Site-wide
        data:         'mcs:data',
        lang:         'mcs:lang',
        dark:         'mcs:dark',
        highContrast: 'mcs:highContrast',
        fontSize:     'mcs:fontSize',
        // Public submissions
        registrations: 'mcs:registrations',
        tours:         'mcs:tours',
        feedback:      'mcs:feedback',
        announcements: 'mcs:announcements',
        // Parent portal
        parents:           'mcs:parents',
        parentSession:     'mcs:parent:session',
        parentMessages:    'mcs:parent:messages',
        parentPermissions: 'mcs:parent:permissions',
        fees:              'mcs:fees',
        // Student/teacher
        students: 'mcs:students',
        grades:   'mcs:grades',
        teachers: 'mcs:teachers',
        teacherSession: 'mcs:teacher:session'
    };

    /* Legacy underscore keys still read for backward compat */
    const MCS_KEY_FALLBACKS = {
        'mcs:announcements':      ['mcs_announcements'],
        'mcs:parents':            ['mcs_parent_accounts'],
        'mcs:parent:session':     ['mcs_parent_session'],
        'mcs:parent:messages':    ['mcs_parent_messages'],
        'mcs:parent:permissions': ['mcs_permissions'],
        'mcs:fees':               ['mcs_fee_records'],
        'mcs:students':           ['mcs_master_students'],
        'mcs:grades':             ['mcs_master_grades'],
        'mcs:feedback':           ['mcs_comments'],
        'mcs:teachers':           ['mcs_teacher_accounts'],
        'mcs:teacher:session':    ['mcs_teacher_session']
    };

    /* ---------- DEFAULTS ---------- */
    const MCS_DEFAULTS = {
        school: {
            name: 'Meki Catholic School', shortName: 'MCS',
            motto: 'Forming Minds, Touching Hearts', founded: 2002,
            phone: '+251-221-123456', whatsapp: '+251911223344',
            email: 'info@mcsmeki.edu.et',
            location: 'Meki, East Shewa, Oromia, Ethiopia',
            address: 'Meki Catholic Secretariat, Meki, Ethiopia',
            hours: 'Mon–Fri · 08:00–16:30',
            coordinates: { lat: 8.15, lng: 38.8167 }
        },
        stats: { students: 1250, universityPlacement: 98, clubs: 35, faculty: 40, nationalities: 12, examPassRate: 98.7 },
        grades: ['Grade 9 (2026)', 'Grade 10', 'Grade 11', 'Grade 12'],
        tourSlots: ['09:00', '10:30', '13:00', '14:30'],
        ticker: [
            '🎓 National Exam Results 2025: 98.7% Pass Rate',
            '🏆 MCS Debate Team Wins Regional Title',
            '📢 New STEM Lab Inaugurated',
            '🕊️ Enrollment for 2026 Open'
        ],
        keyDates: [
            { emoji: '📅', label: 'Grade 12 Mock Exams', date: 'May 10–20, 2026' },
            { emoji: '🏫', label: 'New Student Orientation', date: 'September 2, 2026' },
            { emoji: '🎓', label: 'Graduation Ceremony', date: 'June 28, 2026' }
        ],
        testimonials: [
            { text: 'MCS shaped my future with academic rigor and strong values. The teachers are truly supportive!', author: 'Biruk D.', role: "Alumnus, Harvard '28", consentOn: '2024-09-12', verified: true },
            { text: 'Inclusive community and top-notch STEM facilities. Proud MCS graduate!', author: 'Meron T.', role: 'Engineering Student', consentOn: '2024-10-03', verified: true },
            { text: 'The spiritual foundation + international curriculum is unmatched. Best decision for our daughter.', author: 'Parents’ Council', role: 'Parent Representative', consentOn: '2025-01-20', verified: true }
        ],
        services: [
            { icon: 'fa-book-open', title: 'Digital Library+', desc: 'E-books, past exam papers & research portals.', href: 'library-gate.html' },
            { icon: 'fa-chart-line', title: 'Results Hub', desc: 'Real-time grades, transcripts & analytics.', href: 'results.html' },
            { icon: 'fa-users-viewfinder', title: 'Diversity Dashboard', desc: 'Interactive charts: regional & religious inclusion.', href: 'stats.html' },
            { icon: 'fa-calendar-check', title: 'Student Hub', desc: 'Exam schedules, national papers & community.', href: 'hub.html' },
            { icon: 'fa-laptop-code', title: 'Staff Gateway', desc: 'Grade management & analytics for teachers.', href: 'faculty.html', badge: 'Secure' },
            { icon: 'fa-calendar-alt', title: 'Upcoming Events', desc: 'Academic calendar, conferences & activities.', href: 'calendar.html' }
        ],
        programs: [
            { meta: 'Grade 9–10', title: 'Foundation Years', icon: 'fa-seedling', desc: 'Broad national curriculum with enrichment in English, mathematics, and the sciences.', highlights: ['National curriculum core', 'English mastery track', 'Guidance & pastoral care'], href: 'admissions.html' },
            { meta: 'Grade 11–12', title: 'Senior School', icon: 'fa-graduation-cap', desc: 'National examination mastery plus university counselling and international pathways.', highlights: ['University counselling', 'Exam prep labs', 'Scholarship application support'], href: 'results.html' },
            { meta: 'STEM', title: 'Science, Tech & Robotics', icon: 'fa-microchip', desc: 'New AI-ready labs, robotics club, and regional competition record.', highlights: ['AI-ready laboratories', 'Robotics & coding', 'Regional STEM fairs'], href: 'campus life.html' },
            { meta: 'Arts & Sport', title: 'Arts, Music & Athletics', icon: 'fa-masks-theater', desc: 'Twelve sports codes, choir, drama, and visual arts studios.', highlights: ['12 sports codes', 'Choir & drama', 'Annual arts showcase'], href: 'campus life.html' },
            { meta: 'Formation', title: 'Catholic Formation', icon: 'fa-dove', desc: 'Ethics, service, and pastoral care that respects every faith background.', highlights: ['Ethics & service learning', 'Interfaith dialogue', 'Pastoral counselling'], href: 'consultation.html' }
        ],
        outcomes: {
            header: ['Year', 'Cohort', 'National Exam Pass', 'University Placement', 'Top Destinations'],
            rows: [
                ['2025', '142', '98.7%', '98%', 'AAU Medicine (4), AAU Engineering (12), Harvard (1)'],
                ['2024', '138', '98.1%', '97%', 'AAU (18), Adama Science & Tech (9), International (6)'],
                ['2023', '134', '97.6%', '96%', 'AAU (15), Jimma University (7), International (5)']
            ],
            note: 'Sources: Ethiopian National Examination Centre results; university matriculation records held by the Registrar.'
        },
        fees: {
            academicYear: '2026/27',
            tuitionHeader: ['Grade', 'Per term (ETB)'],
            tuition: [['Grade 9', '18,000'], ['Grade 10', '19,500'], ['Grade 11', '21,000'], ['Grade 12', '23,000']],
            addonsHeader: ['Item', 'Amount (ETB)', 'Note'],
            addons: [
                ['Registration fee', '2,000', 'One-time, non-refundable'],
                ['School bus', '3,500', 'Per term, within Meki town'],
                ['Lunch programme', '2,800', 'Per term, optional'],
                ['Uniform set', '2,200', 'Per academic year']
            ],
            note: 'Fees are payable per term, due two weeks before term start. Merit and need-based scholarships up to 50% are available — apply by June 1.'
        },
        admissionsSteps: [
            { title: 'Inquire', desc: 'Submit the short form or call the office.', dur: '2 minutes' },
            { title: 'Campus Tour', desc: 'Walk the labs, meet a teacher, see a class.', dur: '45 minutes' },
            { title: 'Application', desc: 'Form + documents: transcripts, birth certificate, photo.', dur: '3 days' },
            { title: 'Entrance Assessment', desc: 'English, mathematics, and a short interview.', dur: '90 minutes' },
            { title: 'Offer & Enrollment', desc: 'Sign, pay deposit, and complete uniform fitting.', dur: '5 days' }
        ],
        accreditations: [
            { name: 'Ethiopia Ministry of Education', body: 'License No. — pending confirmation', href: 'https://www.moe.gov.et/', verify: 'Verify with Ministry' },
            { name: 'Meki Catholic Secretariat', body: 'Governing body — listed', href: 'https://catholicethiopia.org/', verify: 'View secretariat' },
            { name: 'National Examination Centre', body: 'Registered examination centre', href: 'https://www.nae.gov.et/', verify: 'Check centre code' }
        ],
        faqs: [
            { q: 'What grades does Meki Catholic School offer?', a: 'Grade 9 through Grade 12, with a planned expansion to Grade 8 for 2027.' },
            { q: 'When is the application deadline?', a: 'Applications for the 2026/27 academic year are accepted until August 15, 2026. Early applications receive priority for scholarships.' },
            { q: 'What are the fees?', a: 'Tuition ranges from 18,000 to 23,000 ETB per term depending on grade, plus optional add-ons. See the Fees section for the full schedule.' },
            { q: 'Do you offer scholarships?', a: 'Yes. Merit and need-based scholarships cover up to 50% of tuition. Applications open in April and close June 1.' },
            { q: 'What curriculum do you follow?', a: 'The Ethiopian national curriculum, enriched with international-standard STEM, English mastery, and Catholic formation.' },
            { q: 'Is the school open to all faiths?', a: 'Yes. Meki Catholic School welcomes students of every faith background.' },
            { q: 'What languages of instruction are used?', a: 'English and Amharic are the primary languages of instruction, with Afaan Oromo supported in pastoral and community programmes.' },
            { q: 'How do I book a campus tour?', a: 'Use the tour booking form below, or contact the admissions office by phone or WhatsApp.' }
        ],
        privacy: [
            { h: 'What we collect', p: 'Name, email, phone, grade of interest, and the message you send us.' },
            { h: 'How it is used', p: 'Only to respond to your admission inquiry or to arrange a campus tour.' },
            { h: 'Where it is stored', p: 'Submissions are stored in your browser (localStorage) so the admissions office can export them.' },
            { h: "Children's data", p: 'We do not knowingly collect data from children under 13. All inquiries must be made by a parent or guardian.' },
            { h: 'Your rights', p: 'You may request correction or deletion at any time by emailing info@mcsmeki.edu.et.' }
        ],
        videoTranscript: 'Campus tour: main gate, academic block, science labs, library, dining hall, and the chapel.'
    };

    function loadMCSData() {
        const stored = store.get(MCS_KEYS.data, null);
        const merged = deepClone(MCS_DEFAULTS);
        if (stored && typeof stored === 'object') {
            Object.keys(stored).forEach(k => { merged[k] = stored[k]; });
        }
        return merged;
    }

    const MCS_DATA = loadMCSData();

    /* ---------- I18N (FULL — includes all adm_* keys used by admissions.html) ---------- */
    const I18N = {
        en: {
            skip_link: 'Skip to main content',
            // Nav
            nav_home: 'Home', nav_admissions: 'Admissions', nav_events: 'Events',
            nav_news: 'News', nav_guide: 'Guide', nav_results: 'Results',
            nav_rules: 'Rules', nav_portals: 'Portals',
            nav_parent: 'Parent', nav_teacher: 'Teacher',
            nav_principal: 'Principal', nav_admin: 'Admin',
            nav_tour: 'Book a Tour',
            // Footer
            footer_explore: 'Explore', footer_admissions: 'Admissions',
            footer_registration: 'Registration', footer_news: 'News & Events',
            footer_conduct: 'Code of Conduct', footer_fees: 'Fees',
            footer_faq: 'FAQ', footer_contact: 'Contact',
            // Admissions — hero & section headers
            adm_eyebrow: 'ADMISSIONS 2026/27',
            adm_hero_title: 'Your Journey Starts Here',
            adm_hero_lead: 'Grade 9–12 · National curriculum · International standards · Catholic formation',
            adm_cta_apply: 'Start Application',
            adm_cta_tour: 'Book a Tour',
            adm_subnav_apply: 'Apply', adm_subnav_process: 'Process', adm_subnav_fees: 'Fees',
            adm_subnav_tour: 'Tour', adm_subnav_faq: 'FAQ', adm_subnav_contact: 'Contact',
            adm_apply_title: 'Application',
            adm_apply_lead: 'Four steps. Save and resume any time.',
            adm_step1: 'Student & Family', adm_step2: 'Academic',
            adm_step3: 'Documents', adm_step4: 'Review',
            adm_step1_lead: 'Tell us about the student and the primary contact.',
            adm_step2_lead: 'Previous schooling and interests.',
            adm_step3_lead: 'Photo, transcripts, and ID.',
            adm_step4_lead: 'Check your answers before submitting.',
            // Admissions — form labels
            form_student_name: 'Student Full Name', form_dob: 'Date of Birth',
            form_gender: 'Gender', form_nationality: 'Nationality',
            form_student_type: 'Student Type',
            form_student_local: 'Ethiopian (Local)',
            form_student_intl: 'International (Non-Ethiopian)',
            form_passport: 'Passport Number',
            form_local_id: 'Ethiopian ID / Birth Certificate No.',
            form_parent_name: 'Parent / Guardian Name',
            form_parent_email: 'Parent Email',
            form_parent_phone: 'Phone (with country code)',
            form_address: 'Full Address',
            form_grade: 'Applying for Grade',
            form_stream: 'Preferred Stream (Grades 11–12)',
            form_prev_school: 'Previous School',
            form_avg_grade: 'Last Year Average (%)',
            form_eng_prof: 'English Proficiency',
            form_motivation: 'Why MCS? (max 200 words)',
            form_scholarship_check: 'Apply for Need-Based Scholarship',
            form_income: 'Annual Household Income',
            form_aid_reason: 'Why do you need financial aid?',
            form_photo: 'Passport Photo',
            form_docs: 'Academic Documents (Report Card / Transcript)',
            form_id: 'ID / Passport Copy',
            form_terms: 'I confirm the information is accurate and I accept the school policy.',
            form_next: 'Next', form_prev: 'Previous', form_submit: 'Submit Application',
            form_review_title: 'Please review your application',
            form_required: 'Required',
            form_invalid_email: 'Please enter a valid email address',
            // Admissions — draft / process / fees
            adm_draft_found: 'You have an unsaved application',
            adm_draft_resume: 'Resume',
            adm_draft_discard: 'Start Fresh',
            adm_process_title: 'How to Join',
            adm_process_lead: 'Five steps from first question to first day.',
            adm_fees_title: 'Fees 2026/27',
            adm_fees_lead: 'Published in full — no hidden costs.',
            adm_fees_calc_title: 'Fee Calculator',
            adm_fees_calc_grade: 'Select grade',
            adm_fees_calc_tuition: 'Tuition',
            adm_fees_calc_addons: 'Optional add-ons',
            adm_fees_calc_total: 'Total per term',
            adm_outcomes_title: 'Recent Outcomes',
            adm_outcomes_lead: 'Latest cohort results.',
            adm_accred_title: 'Accreditations',
            adm_testimonials_title: 'From Our Community',
            adm_tour_title: 'Book a Campus Tour',
            adm_tour_lead: 'See the labs, meet a teacher, walk the campus.',
            form_tour_date: 'Preferred date', form_tour_time: 'Time',
            form_tour_name: 'Name', form_tour_phone: 'Phone',
            form_tour_email: 'Email', form_tour_grade: 'Grade',
            form_tour_submit: 'Request Tour',
            adm_faq_title: 'Frequently Asked',
            adm_faq_lead: 'Everything families ask before they visit.',
            adm_contact_title: 'Talk to Admissions',
            adm_contact_lead: 'We reply within one school day.',
            adm_contact_whatsapp: 'WhatsApp', adm_contact_call: 'Call',
            adm_contact_email: 'Email',
            adm_stat_students: 'Enrolled Students',
            adm_stat_placement: 'University Placement',
            adm_stat_faculty: 'Expert Faculty',
            adm_stat_nationalities: 'Nationalities',
            adm_success_title: 'Application Submitted',
            adm_success_lead: 'Keep your reference ID — the admissions team will contact you within 5 school days.',
            adm_success_receipt: 'Download Receipt'
        },
        am: {
            skip_link: 'ወደ ዋና ይዘት ዘልለው ይሂዱ',
            nav_home: 'መነሻ', nav_admissions: 'ምዝገባ', nav_events: 'ክስተቶች', nav_news: 'ዜና',
            nav_guide: 'መመሪያ', nav_results: 'ውጤቶች', nav_rules: 'ህጎች', nav_portals: 'ፖርታሎች',
            nav_parent: 'ወላጅ', nav_teacher: 'መምህር', nav_principal: 'ርዕሰ መምህር', nav_admin: 'አስተዳዳሪ',
            nav_tour: 'ጉብኝት ያዝ',
            footer_explore: 'ያስሱ', footer_admissions: 'ምዝገባ', footer_registration: 'ምዝገባ ማድረግ',
            footer_news: 'ዜና እና ክስተቶች', footer_conduct: 'የምግባር ደንብ',
            footer_fees: 'ክፍያዎች', footer_faq: 'ጥያቄዎች', footer_contact: 'አግኙን',
            adm_eyebrow: 'ምዝገባ 2026/27',
            adm_hero_title: 'ጉዞዎ ከዚህ ይጀምራል',
            adm_cta_apply: 'ማመልከቻ ጀምር',
            adm_cta_tour: 'ጉብኝት ያዝ',
            adm_subnav_apply: 'አመልክት', adm_subnav_process: 'ሂደት', adm_subnav_fees: 'ክፍያ',
            adm_subnav_tour: 'ጉብኝት', adm_subnav_faq: 'ጥያቄዎች', adm_subnav_contact: 'አግኙን',
            adm_step1: 'ተማሪ እና ቤተሰብ', adm_step2: 'ትምህርት',
            adm_step3: 'ሰነዶች', adm_step4: 'ግምገማ',
            form_next: 'ቀጣይ', form_prev: 'ቀዳሚ', form_submit: 'ማመልከቻ አስገባ',
            adm_draft_resume: 'ቀጥል', adm_draft_discard: 'አዲስ ጀምር',
            form_student_name: 'የተማሪ ሙሉ ስም', form_dob: 'የትውልድ ቀን', form_gender: 'ጾታ',
            form_parent_name: 'የወላጅ ስም', form_parent_email: 'የወላጅ ኢሜይል', form_parent_phone: 'ስልክ',
            form_grade: 'የሚያመለክቱበት ክፍል'
        },
        om: {
            skip_link: 'Gara qabiyyee ijoo darbi',
            nav_home: 'Fuula Duraa', nav_admissions: 'Galmee', nav_events: 'Taateewwan',
            nav_news: 'Oduu', nav_guide: 'Qajeelfama', nav_results: "Bu'aa",
            nav_rules: 'Seera', nav_portals: 'Portaalota',
            nav_parent: 'Maatii', nav_teacher: 'Barsiisaa',
            nav_principal: 'Imaana', nav_admin: 'Bulchaa',
            nav_tour: 'Daawwannaa Qabadhu',
            footer_explore: "Sakatta'i", footer_admissions: 'Galmee', footer_registration: 'Galmeessuu',
            footer_news: 'Oduu fi Taateewwan', footer_conduct: 'Seera Amalaa',
            footer_fees: 'Kaffaltii', footer_faq: 'Gaaffii', footer_contact: 'Quunnamtii',
            adm_eyebrow: 'GALMEE 2026/27',
            adm_hero_title: 'Imalli Keessan Asii Jalqaba',
            adm_cta_apply: 'Galmee Jalqabi',
            adm_cta_tour: 'Daawwannaa Qabadhu',
            adm_subnav_apply: 'Galmeessi', adm_subnav_process: 'Adeemsa', adm_subnav_fees: 'Kaffaltii',
            adm_subnav_tour: 'Daawwannaa', adm_subnav_faq: 'Gaaffii', adm_subnav_contact: 'Quunnamtii',
            adm_step1: 'Barataa fi Maatii', adm_step2: 'Barnoota',
            adm_step3: 'Galmee', adm_step4: 'Gamaaggama',
            form_next: 'Itti Aanu', form_prev: 'Duraa', form_submit: 'Galmee Galchi',
            adm_draft_resume: 'Itti Fufi', adm_draft_discard: 'Haaraa Jalqabi',
            form_student_name: 'Maqaa Guutuu Barataa', form_dob: 'Guyyaa Dhalootaa',
            form_gender: 'Saala', form_parent_name: 'Maqaa Maatii',
            form_parent_email: 'Imeelii Maatii', form_parent_phone: 'Bilbila',
            form_grade: 'Kutaa'
        }
    };

    let currentLang = store.get(MCS_KEYS.lang, 'en');
    if (!I18N[currentLang]) currentLang = 'en';

    function t(key) {
        return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
    }

    /* ---------- HELPERS ---------- */
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

    function escapeHTML(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    /* ---------- CROSS-KEY STORAGE ---------- */
    function readFirst(keys, fallback) {
        const arr = Array.isArray(keys) ? keys : [keys];
        for (const k of arr) {
            try {
                const raw = localStorage.getItem(k);
                if (raw !== null) return JSON.parse(raw);
            } catch {}
        }
        return fallback;
    }

    function writeBoth(keys, value) {
        const arr = Array.isArray(keys) ? keys : [keys];
        arr.forEach(k => { try { localStorage.setItem(k, JSON.stringify(value)); } catch {} });
    }

    /* ---------- SHARED STYLES (full CSS) ---------- */
    function injectSharedStyles() {
        if ($('#mcs-shared-styles')) return;
        const style = document.createElement('style');
        style.id = 'mcs-shared-styles';
        style.textContent = `
            #mcs-header { position: sticky; top: 0; z-index: 1000; }
            .mcs-nav {
                display: flex; justify-content: space-between; align-items: center;
                padding: 1rem 2rem;
                background: rgba(255,255,255,0.92);
                backdrop-filter: blur(8px);
                box-shadow: 0 1px 3px rgba(0,0,0,0.05);
                border-bottom: 1px solid var(--mcs-border, rgba(0,0,0,0.08));
                transition: background 0.3s;
            }
            body.dark .mcs-nav { background: rgba(15,23,42,0.95); }
            body.high-contrast .mcs-nav { background: #000; border-bottom: 2px solid #FFD700; }
            .mcs-logo { display: flex; align-items: center; gap: 12px; text-decoration: none; }
            .mcs-logo-img { height: 46px; width: 46px; border-radius: 12px; object-fit: cover; background: #F5B04220; }
            .mcs-logo-text {
                font-weight: 900; font-size: 1.25rem; letter-spacing: -0.5px;
                background: linear-gradient(135deg, var(--mcs-navy, #0A192F), var(--mcs-gold, #F5B042));
                -webkit-background-clip: text; background-clip: text; color: transparent;
            }
            body.high-contrast .mcs-logo-text { background: none; -webkit-text-fill-color: #FFD700; color: #FFD700; }
            .mcs-nav-links { display: flex; gap: 1.2rem; align-items: center; flex-wrap: wrap; list-style: none; }
            .mcs-nav-link, .mcs-dropdown-toggle {
                text-decoration: none; font-weight: 600; font-size: 0.82rem;
                color: var(--mcs-navy, #0A192F); transition: color 0.2s;
                background: none; border: none; cursor: pointer;
                font-family: inherit; display: inline-flex; align-items: center; gap: 6px;
                padding: 6px 4px;
            }
            .mcs-nav-link:hover, .mcs-dropdown-toggle:hover { color: var(--mcs-gold, #F5B042); }
            .mcs-nav-link[aria-current="page"] {
                color: var(--mcs-gold, #F5B042);
                text-decoration: underline; text-underline-offset: 6px;
            }
            .mcs-nav-item { position: relative; }
            .mcs-dropdown {
                display: none; position: absolute; top: calc(100% + 10px); right: 0;
                min-width: 200px; background: var(--mcs-white, #fff);
                border: 1px solid var(--mcs-border, rgba(0,0,0,0.08));
                border-radius: 14px; box-shadow: 0 20px 25px -12px rgba(0,0,0,0.1);
                padding: 8px; list-style: none; z-index: 1001;
            }
            .mcs-nav-item.open .mcs-dropdown { display: block; }
            .mcs-dropdown li a {
                display: flex; align-items: center; gap: 10px;
                padding: 10px 14px; border-radius: 10px; font-size: 0.82rem;
                text-decoration: none; color: var(--mcs-navy, #0A192F);
            }
            .mcs-dropdown li a:hover { background: var(--mcs-light-bg, #F8FAFC); }
            .mcs-nav-cta {
                background: linear-gradient(135deg, #F5B042, #E6A017);
                color: #0A192F !important; padding: 8px 18px; border-radius: 40px;
                font-weight: 800 !important; font-size: 0.8rem;
                box-shadow: 0 4px 14px rgba(245,176,66,0.35);
                text-decoration: none;
            }
            body.high-contrast .mcs-nav-cta { background: #FFD700; color: #000 !important; }
            .mcs-dark-toggle, .mcs-lang-select {
                background: none; border: 1px solid var(--mcs-border, rgba(0,0,0,0.08));
                font-size: 0.8rem; cursor: pointer; color: var(--mcs-navy, #0A192F);
                padding: 6px 10px; border-radius: 10px; font-family: inherit; font-weight: 600;
            }
            .mcs-dark-toggle:hover { background: var(--mcs-light-bg, #F8FAFC); }
            .mcs-menu-icon {
                display: none; font-size: 1.5rem; cursor: pointer;
                background: none; border: none; color: var(--mcs-navy, #0A192F);
                padding: 8px;
            }
            @media (max-width: 1100px) {
                .mcs-nav-links {
                    position: fixed; top: 72px; left: -100%;
                    width: min(88%, 380px); height: calc(100vh - 72px);
                    background: var(--mcs-white, #fff); flex-direction: column;
                    align-items: stretch; padding: 1.5rem; transition: left 0.3s ease;
                    box-shadow: 5px 0 30px rgba(0,0,0,0.15); z-index: 999; gap: 0.4rem;
                    overflow-y: auto;
                }
                .mcs-nav-links.open { left: 0; }
                .mcs-nav-links li { width: 100%; }
                .mcs-nav-links .mcs-nav-link,
                .mcs-nav-links .mcs-dropdown-toggle {
                    display: flex; width: 100%; padding: 12px 8px; font-size: 0.95rem;
                    justify-content: space-between;
                }
                .mcs-menu-icon { display: block; }
                .mcs-dropdown {
                    position: static; display: none; box-shadow: none;
                    border: none; padding: 0 0 0 16px; min-width: 0; margin-top: 4px;
                }
                .mcs-nav-item.open .mcs-dropdown { display: block; }
                .mcs-logo-text { font-size: 1rem; }
                .mcs-logo-img { height: 38px; width: 38px; }
            }
            #mcs-footer {
                background: #0A192F; color: #cdd9f4;
                padding: 3rem 0 1.5rem; margin-top: 0;
            }
            body.dark #mcs-footer { background: #020617; }
            body.high-contrast #mcs-footer { background: #000; border-top: 2px solid #FFD700; color: #fff; }
            .mcs-footer-inner { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
            .mcs-footer-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 2rem;
            }
            .mcs-footer-grid h3 { color: var(--mcs-gold, #F5B042); margin-bottom: 0.5rem; }
            .mcs-footer-grid h4 { color: #fff; margin-bottom: 0.8rem; font-size: 0.95rem; }
            .mcs-footer-grid p, .mcs-footer-grid li { font-size: 0.85rem; margin-bottom: 0.4rem; }
            .mcs-footer-links { list-style: none; }
            .mcs-footer-links a { color: #cdd9f4; text-decoration: none; }
            .mcs-footer-links a:hover { color: var(--mcs-gold, #F5B042); }
            .mcs-footer-bottom {
                text-align: center; margin-top: 2rem;
                padding-top: 1.5rem; border-top: 1px solid rgba(255,255,255,0.1);
                font-size: 0.8rem;
            }
            .mcs-toast {
                position: fixed; bottom: 30px; left: 50%;
                transform: translateX(-50%) translateY(20px);
                background: var(--mcs-emerald, #2C7A4D); color: #fff;
                padding: 12px 24px; border-radius: 40px;
                font-weight: 700; font-size: 0.85rem;
                box-shadow: 0 20px 25px -12px rgba(0,0,0,0.15);
                opacity: 0; pointer-events: none;
                transition: all 0.3s ease;
                z-index: 3000; display: flex; align-items: center; gap: 8px;
                max-width: 90vw;
            }
            .mcs-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
            .mcs-toast.error { background: #e05a5a; }
            .mcs-a11y-toolbar {
                position: fixed; left: 20px; bottom: 20px;
                background: var(--mcs-white, #fff);
                border: 1px solid var(--mcs-border, rgba(0,0,0,0.08));
                border-radius: 50px; padding: 5px 10px;
                display: flex; gap: 4px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.15);
                z-index: 1001;
            }
            .mcs-a11y-toolbar button {
                background: none; border: none; font-size: 0.85rem;
                cursor: pointer; color: var(--mcs-navy, #0A192F);
                padding: 5px 8px; border-radius: 50%;
                font-family: inherit; font-weight: 700;
            }
            .mcs-a11y-toolbar button:hover { background: var(--mcs-light-bg, #F8FAFC); }
            .mcs-a11y-toolbar button[aria-pressed="true"] { background: var(--mcs-gold, #F5B042); color: #0A192F; }
            .mcs-reveal { opacity: 0; transform: translateY(30px); transition: opacity 0.7s ease, transform 0.7s ease; }
            .mcs-reveal.active { opacity: 1; transform: translateY(0); }
            .mcs-counter { font-variant-numeric: tabular-nums; }
            @media (prefers-reduced-motion: reduce) {
                .mcs-reveal { opacity: 1; transform: none; transition: none; }
            }
            @media (max-width: 600px) {
                .mcs-a11y-toolbar { left: 10px; bottom: 10px; }
            }
        `;
        document.head.appendChild(style);
    }

    /* ---------- TOAST ---------- */
    function toast(msg, isError = false) {
        let el = $('#mcs-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'mcs-toast';
            el.className = 'mcs-toast';
            el.setAttribute('role', 'status');
            el.setAttribute('aria-live', 'polite');
            document.body.appendChild(el);
        }
        el.innerHTML = '<i class="fas ' + (isError ? 'fa-exclamation-circle' : 'fa-check-circle') + '" aria-hidden="true"></i> ' + escapeHTML(msg);
        el.classList.toggle('error', isError);
        el.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => el.classList.remove('show'), 3000);
    }

    /* ---------- NAV ---------- */
    const NAV_ITEMS = [
        { key: 'nav_home', href: 'index.html' },
        { key: 'nav_admissions', href: 'admissions.html' },
        { key: 'nav_events', href: 'calendar.html' },
        { key: 'nav_news', href: 'news.html' },
        { key: 'nav_guide', href: 'consultation.html' },
        { key: 'nav_results', href: 'results.html' },
        { key: 'nav_rules', href: 'conduct.html' },
        { key: 'nav_portals', children: [
            { key: 'nav_parent', href: 'parent-login.html', icon: 'fa-user' },
            { key: 'nav_teacher', href: 'teacher-login.html', icon: 'fa-chalkboard-user' },
            { key: 'nav_principal', href: 'Principal.html', icon: 'fa-user-tie' },
            { key: 'nav_admin', href: 'admin-login.html', icon: 'fa-shield-halved' }
        ]}
    ];

    function renderNav(activeHref) {
        const header = $('#mcs-header');
        if (!header) return;
        const itemsHtml = NAV_ITEMS.map(item => {
            if (item.children) {
                return `<li class="mcs-nav-item">
                    <button class="mcs-dropdown-toggle" aria-expanded="false" aria-haspopup="true">
                        ${t(item.key)} <i class="fas fa-chevron-down" aria-hidden="true" style="font-size:0.65rem;"></i>
                    </button>
                    <ul class="mcs-dropdown" role="menu">
                        ${item.children.map(c => `<li><a href="${c.href}" role="menuitem"><i class="fas ${c.icon}" aria-hidden="true"></i> ${t(c.key)}</a></li>`).join('')}
                    </ul>
                </li>`;
            }
            const active = activeHref === item.href ? ' aria-current="page"' : '';
            return `<li class="mcs-nav-item"><a href="${item.href}" class="mcs-nav-link"${active}>${t(item.key)}</a></li>`;
        }).join('');

        header.innerHTML = `
            <nav class="mcs-nav" aria-label="Main navigation">
                <a class="mcs-logo" href="index.html">
                    <img src="photo/Logo.jpg" alt="MCS crest" class="mcs-logo-img"
                         onerror="this.onerror=null;this.src='https://placehold.co/200x200/0A192F/F5B042?text=MCS'">
                    <span class="mcs-logo-text">MEKI CATHOLIC SCHOOL</span>
                </a>
                <button class="mcs-menu-icon" id="mcs-menu-toggle"
                        aria-label="Toggle navigation" aria-expanded="false" aria-controls="mcs-nav-links">
                    <i class="fas fa-bars" aria-hidden="true"></i>
                </button>
                <ul class="mcs-nav-links" id="mcs-nav-links">
                    ${itemsHtml}
                    <li><a href="admissions.html#tour" class="mcs-nav-cta">
                        <i class="fas fa-calendar-check" aria-hidden="true"></i> ${t('nav_tour')}
                    </a></li>
                    <li>
                        <select class="mcs-lang-select" id="mcs-lang" aria-label="Language">
                            <option value="en"${currentLang === 'en' ? ' selected' : ''}>EN</option>
                            <option value="am"${currentLang === 'am' ? ' selected' : ''}>አማ</option>
                            <option value="om"${currentLang === 'om' ? ' selected' : ''}>OM</option>
                        </select>
                    </li>
                    <li>
                        <button class="mcs-dark-toggle" id="mcs-dark-toggle" aria-label="Toggle dark mode" aria-pressed="false">
                            <i class="fas fa-moon" aria-hidden="true"></i>
                        </button>
                    </li>
                </ul>
            </nav>`;

        const toggle = $('#mcs-menu-toggle');
        const links = $('#mcs-nav-links');
        toggle.addEventListener('click', () => {
            const open = links.classList.toggle('open');
            toggle.setAttribute('aria-expanded', String(open));
            toggle.querySelector('i').className = open ? 'fas fa-times' : 'fas fa-bars';
        });
        $$('.mcs-dropdown-toggle').forEach(btn => {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                const li = btn.closest('.mcs-nav-item');
                const open = li.classList.toggle('open');
                btn.setAttribute('aria-expanded', String(open));
            });
        });
        document.addEventListener('click', () => {
            $$('.mcs-nav-item.open').forEach(n => {
                n.classList.remove('open');
                const b = n.querySelector('.mcs-dropdown-toggle');
                if (b) b.setAttribute('aria-expanded', 'false');
            });
        });
        $('#mcs-lang').addEventListener('change', e => applyLang(e.target.value));

        const darkBtn = $('#mcs-dark-toggle');
        const isDark = document.body.classList.contains('dark');
        darkBtn.setAttribute('aria-pressed', String(isDark));
        darkBtn.querySelector('i').className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        darkBtn.addEventListener('click', () => {
            const on = document.body.classList.toggle('dark');
            store.set(MCS_KEYS.dark, on);
            darkBtn.setAttribute('aria-pressed', String(on));
            darkBtn.querySelector('i').className = on ? 'fas fa-sun' : 'fas fa-moon';
            window.dispatchEvent(new CustomEvent('mcs:darkchange', { detail: { dark: on } }));
        });
    }

    /* ---------- FOOTER ---------- */
    function renderFooter() {
        const foot = $('#mcs-footer');
        if (!foot) return;
        const s = MCS_DATA.school;
        foot.innerHTML = `
            <div class="mcs-footer-inner">
                <div class="mcs-footer-grid">
                    <div>
                        <h3>${escapeHTML(s.shortName)} ${escapeHTML(s.name.split(' ').slice(-1)[0].toUpperCase())}</h3>
                        <p>${escapeHTML(s.motto)} since ${s.founded}</p>
                    </div>
                    <div>
                        <h4>${t('footer_explore')}</h4>
                        <ul class="mcs-footer-links">
                            <li><a href="admissions.html">${t('footer_admissions')}</a></li>
                            <li><a href="registeration.html">${t('footer_registration')}</a></li>
                            <li><a href="news.html">${t('footer_news')}</a></li>
                            <li><a href="conduct.html">${t('footer_conduct')}</a></li>
                            <li><a href="admissions.html#fees">${t('footer_fees')}</a></li>
                            <li><a href="admissions.html#faq">${t('footer_faq')}</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4>${t('footer_contact')}</h4>
                        <p><i class="fas fa-phone-alt" aria-hidden="true"></i> ${escapeHTML(s.phone)}</p>
                        <p><i class="fas fa-envelope" aria-hidden="true"></i> ${escapeHTML(s.email)}</p>
                        <p><i class="fas fa-map-marker-alt" aria-hidden="true"></i> ${escapeHTML(s.address)}</p>
                    </div>
                </div>
                <div class="mcs-footer-bottom">
                    &copy; ${new Date().getFullYear()} ${escapeHTML(s.name)} – International Standards, Ethiopian Heart.
                </div>
            </div>`;
    }

    /* ---------- LANGUAGE ---------- */
    function applyLang(lang) {
        if (!I18N[lang]) lang = 'en';
        currentLang = lang;
        store.set(MCS_KEYS.lang, lang);
        document.documentElement.lang = lang;
        $$('[data-i18n]').forEach(el => {
            const val = t(el.dataset.i18n);
            if (val) el.textContent = val;
        });
        $$('[data-i18n-placeholder]').forEach(el => {
            el.placeholder = t(el.dataset.i18nPlaceholder);
        });
        const sel = $('#mcs-lang');
        if (sel) sel.value = lang;
        window.dispatchEvent(new CustomEvent('mcs:langchange', { detail: { lang } }));
    }

    /* ---------- A11Y ---------- */
    function initA11y() {
        if (!$('#mcs-a11y-toolbar')) {
            const tb = document.createElement('div');
            tb.id = 'mcs-a11y-toolbar';
            tb.className = 'mcs-a11y-toolbar';
            tb.setAttribute('role', 'toolbar');
            tb.setAttribute('aria-label', 'Accessibility');
            tb.innerHTML = `
                <button id="mcs-font-inc" aria-label="Increase text size">A+</button>
                <button id="mcs-font-dec" aria-label="Decrease text size">A−</button>
                <button id="mcs-contrast" aria-label="Toggle high contrast" aria-pressed="false">◐</button>`;
            document.body.appendChild(tb);
        }
        if (store.get(MCS_KEYS.dark, false)) document.body.classList.add('dark');
        if (store.get(MCS_KEYS.highContrast, false)) {
            document.body.classList.add('high-contrast');
            const b = $('#mcs-contrast');
            if (b) b.setAttribute('aria-pressed', 'true');
        }
        let fontSize = store.get(MCS_KEYS.fontSize, 100);
        document.body.style.fontSize = fontSize + '%';
        $('#mcs-font-inc').addEventListener('click', () => {
            if (fontSize < 130) { fontSize += 10; document.body.style.fontSize = fontSize + '%'; store.set(MCS_KEYS.fontSize, fontSize); }
        });
        $('#mcs-font-dec').addEventListener('click', () => {
            if (fontSize > 80) { fontSize -= 10; document.body.style.fontSize = fontSize + '%'; store.set(MCS_KEYS.fontSize, fontSize); }
        });
        $('#mcs-contrast').addEventListener('click', e => {
            const on = document.body.classList.toggle('high-contrast');
            e.currentTarget.setAttribute('aria-pressed', String(on));
            store.set(MCS_KEYS.highContrast, on);
        });
    }

    /* ---------- MODALS ---------- */
    function openModal(id) {
        const m = document.getElementById(id);
        if (!m) return;
        m.classList.add('open');
        m._lastFocused = document.activeElement;
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
            const first = m.querySelector('input, select, button, textarea');
            if (first) first.focus();
        }, 50);
    }
    function closeModal(id) {
        const m = document.getElementById(id);
        if (!m) return;
        m.classList.remove('open');
        document.body.style.overflow = '';
        if (m._lastFocused && m._lastFocused.focus) m._lastFocused.focus();
    }
    function trapFocus(e, dialog) {
        if (e.key !== 'Tab') return;
        const focusables = dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    /* ---------- REVEAL / COUNTERS ---------- */
    function initReveal() {
        const reveals = $$('.mcs-reveal');
        if (!('IntersectionObserver' in window)) { reveals.forEach(r => r.classList.add('active')); return; }
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('active'); io.unobserve(e.target); }
            });
        }, { threshold: 0.15 });
        reveals.forEach(r => io.observe(r));
    }
    function animateCounters() {
        $$('.mcs-counter').forEach(counter => {
            const target = +counter.dataset.target || 0;
            let count = 0;
            const step = Math.max(1, target / 50);
            const tick = () => {
                count = Math.min(target, count + step);
                counter.textContent = Math.ceil(count);
                if (count < target) requestAnimationFrame(tick);
                else counter.textContent = target;
            };
            tick();
        });
    }

    /* ---------- SCHEMA ---------- */
    function injectSchema(extras = []) {
        $$('[data-mcs-schema]').forEach(n => n.remove());
        const s = MCS_DATA.school;
        addSchema({
            '@context': 'https://schema.org',
            '@type': 'School',
            name: s.name, url: 'https://mcsmeki.edu.et/',
            telephone: s.phone, email: s.email,
            foundingDate: String(s.founded),
            address: {
                '@type': 'PostalAddress',
                streetAddress: s.address,
                addressLocality: 'Meki',
                addressRegion: 'East Shewa, Oromia',
                addressCountry: 'ET'
            },
            geo: {
                '@type': 'GeoCoordinates',
                latitude: s.coordinates?.lat || 0,
                longitude: s.coordinates?.lng || 0
            }
        });
        extras.forEach(e => addSchema(e));
    }
    function addSchema(obj) {
        const sc = document.createElement('script');
        sc.type = 'application/ld+json';
        sc.setAttribute('data-mcs-schema', 'true');
        sc.textContent = JSON.stringify(obj);
        document.head.appendChild(sc);
    }

    /* ---------- ADMIN SESSION ---------- */
    function getSession() {
        try {
            const raw = localStorage.getItem(MCS_KEYS.adminSession);
            if (!raw) return null;
            const s = JSON.parse(raw);
            if (!s.expiresAt || s.expiresAt < Date.now()) {
                localStorage.removeItem(MCS_KEYS.adminSession);
                return null;
            }
            return s;
        } catch { return null; }
    }

    function requireAuth(redirectTo) {
        const s = getSession();
        if (!s) {
            window.location.href = redirectTo || 'admin-login.html';
            return null;
        }
        return s;
    }

    function extendSession() {
        try {
            const raw = localStorage.getItem(MCS_KEYS.adminSession);
            if (!raw) return;
            const s = JSON.parse(raw);
            s.expiresAt = Date.now() + 30 * 60 * 1000;
            localStorage.setItem(MCS_KEYS.adminSession, JSON.stringify(s));
        } catch {}
    }

    function logout() {
        try { localStorage.removeItem(MCS_KEYS.adminSession); } catch {}
        window.location.href = 'admin-login.html';
    }

    /* ---------- AUDIT LOG ---------- */
    function auditLog(action, detail, actor) {
        try {
            const list = JSON.parse(localStorage.getItem(MCS_KEYS.adminAudit) || '[]');
            list.push({
                action,
                detail: detail || {},
                at: Date.now(),
                by: actor || 'admin'
            });
            localStorage.setItem(MCS_KEYS.adminAudit, JSON.stringify(list.slice(-1000)));
        } catch {}
    }

    /* ---------- CSV EXPORT ---------- */
    function exportCSV(key, filename) {
        const rows = store.get(key, []);
        if (!rows.length) { toast('No data to export', true); return; }
        const headers = Object.keys(rows[0]);
        const csv = [headers.join(',')]
            .concat(rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')))
            .join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename; a.click();
        URL.revokeObjectURL(url);
        toast(`Exported ${rows.length} rows`);
    }

    /* ---------- FILE META ---------- */
    async function fileToMeta(file, includeBase64 = false, maxBase64Bytes = 500 * 1024) {
        const meta = { name: file.name, size: file.size, type: file.type };
        if (includeBase64 && file.size <= maxBase64Bytes) {
            try {
                meta.dataUrl = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = e => resolve(e.target.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });
            } catch (e) { console.warn('FileReader failed:', e); }
        }
        return meta;
    }

    /* ---------- BOOT ---------- */
    function bootCommon(activeHref) {
        injectSharedStyles();
        initA11y();
        renderNav(activeHref);
        renderFooter();
        initReveal();
        if (store.get(MCS_KEYS.dark, false)) document.body.classList.add('dark');
        injectSchema();
    }

    /* ---------- EXPOSE ---------- */
    global.MCS = {
        MCS_DATA, MCS_DEFAULTS, MCS_KEYS, MCS_KEY_FALLBACKS,
        store, t, escapeHTML, toast,
        $, $$,
        renderNav, renderFooter, applyLang, initA11y,
        openModal, closeModal, trapFocus,
        initReveal, animateCounters,
        injectSchema,
        getSession, requireAuth, extendSession, logout, auditLog,
        readFirst, writeBoth,
        exportCSV, fileToMeta, deepClone, bootCommon,
        loadMCSData,
        get currentLang() { return currentLang; }
    };

    /* ---------- TOP-LEVEL GLOBALS (per handoff spec) ---------- */
    global.MCS_DATA = MCS_DATA;
    global.MCS_DEFAULTS = MCS_DEFAULTS;
    global.store = store;
    global.t = t;
    global.applyLang = applyLang;
    global.renderNav = renderNav;
    global.renderFooter = renderFooter;
    global.toast = toast;
    global.openModal = openModal;
    global.closeModal = closeModal;
    global.trapFocus = trapFocus;
    global.getSession = getSession;
    global.requireAuth = requireAuth;
    global.extendSession = extendSession;
    global.logout = logout;
    global.auditLog = auditLog;
    global.readFirst = readFirst;
    global.writeBoth = writeBoth;
    global.injectSchema = injectSchema;
    global.escapeHTML = escapeHTML;
    global.$ = $;
    global.$$ = $$;

})(window);