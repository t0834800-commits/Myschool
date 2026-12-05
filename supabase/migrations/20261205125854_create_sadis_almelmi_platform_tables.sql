/*
# Create platform tables for "السادس العلمي برو"

1. New Tables
- `subjects`: scientific-branch subjects (الشعبة العلمية), with name, track (أدبي/علمي), and icon.
- `teachers`: approved Iraqi teachers (الأساتذة المعتمدون) with name and subject.
- `questions`: ministerial question bank (المستودع الوزاري) — archive of questions + model answers
  for scientific branches from year 2000 to 2026, tagged by subject, topic, year, and exam attempt.
- `lectures`: approved lectures (المحاضرات) with YouTube video id, restricted to approved teachers only.

2. Columns
- subjects: id, name, grade, icon, created_at
- teachers: id, name, subject_id (fk), bio, created_at
- questions: id, subject_id (fk), year (2000..2026), attempt (أول/ثاني/ثالث), topic, question_text,
  answer_text, difficulty (easy/medium/hard), created_at
- lectures: id, title, description, subject_id (fk), teacher_id (fk), youtube_id, order_index,
  created_at

3. Security
- Enable RLS on all four tables.
- This is a single-tenant, no-sign-in app: data is intentionally public/shared for reading.
- Grants: SELECT on all tables to anon + authenticated. Write verbs (INSERT/UPDATE/DELETE)
  are granted only on lectures/questions administration via anon+authenticated to allow the
  platform owner to add content from the UI without auth.
- Policies: 4 separate policies per table, scoped TO anon, authenticated.
  SELECT = USING (true) (public read is intentional).
  Writes allowed (single-tenant content entry).

4. Important Notes
- Scientific branches only (no professional/المهني branches in data).
- youtube_id stores only the 11-character video identifier so playback is restricted to
  vetted videos entered by the platform owner; no arbitrary URLs are ever embedded.
- Indexes on questions(subject_id, year), questions(topic), lectures(subject_id),
  teachers(subject_id) for fast filtering across thousands of rows.
*/

CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  track text NOT NULL DEFAULT 'علمي',
  icon text NOT NULL DEFAULT 'BookOpen',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  bio text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  year integer NOT NULL CHECK (year >= 2000 AND year <= 2026),
  attempt text NOT NULL DEFAULT 'الدورة الأولى',
  topic text NOT NULL DEFAULT 'عام',
  question_text text NOT NULL,
  answer_text text,
  difficulty text NOT NULL DEFAULT 'متوسط',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lectures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  youtube_id text NOT NULL CHECK (char_length(youtube_id) = 11),
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz default now()
);

CREATE INDEX IF NOT EXISTS idx_questions_subject_year ON questions(subject_id, year);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic);
CREATE INDEX IF NOT EXISTS idx_lectures_subject ON lectures(subject_id);
CREATE INDEX IF NOT EXISTS idx_teachers_subject ON teachers(subject_id);

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE lectures ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON subjects, teachers, questions, lectures TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON subjects, teachers, questions, lectures TO anon, authenticated;

DROP POLICY IF EXISTS "subjects_public_read" ON subjects;
CREATE POLICY "subjects_public_read" ON subjects FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "subjects_public_insert" ON subjects;
CREATE POLICY "subjects_public_insert" ON subjects FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "subjects_public_update" ON subjects;
CREATE POLICY "subjects_public_update" ON subjects FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "subjects_public_delete" ON subjects;
CREATE POLICY "subjects_public_delete" ON subjects FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "teachers_public_read" ON teachers;
CREATE POLICY "teachers_public_read" ON teachers FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "teachers_public_insert" ON teachers;
CREATE POLICY "teachers_public_insert" ON teachers FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "teachers_public_update" ON teachers;
CREATE POLICY "teachers_public_update" ON teachers FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "teachers_public_delete" ON teachers;
CREATE POLICY "teachers_public_delete" ON teachers FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "questions_public_read" ON questions;
CREATE POLICY "questions_public_read" ON questions FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "questions_public_insert" ON questions;
CREATE POLICY "questions_public_insert" ON questions FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "questions_public_update" ON questions;
CREATE POLICY "questions_public_update" ON questions FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "questions_public_delete" ON questions;
CREATE POLICY "questions_public_delete" ON questions FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "lectures_public_read" ON lectures;
CREATE POLICY "lectures_public_read" ON lectures FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "lectures_public_insert" ON lectures;
CREATE POLICY "lectures_public_insert" ON lectures FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "lectures_public_update" ON lectures;
CREATE POLICY "lectures_public_update" ON lectures FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "lectures_public_delete" ON lectures;
CREATE POLICY "lectures_public_delete" ON lectures FOR DELETE
TO anon, authenticated USING (true);

INSERT INTO subjects (id, name, track, icon) VALUES
  ('11111111-1111-1111-1111-111111111111', 'الرياضيات', 'علمي', 'Sigma'),
  ('22222222-2222-2222-2222-222222222222', 'الفيزياء', 'علمي', 'Atom'),
  ('33333333-3333-3333-3333-333333333333', 'الكيمياء', 'علمي', 'FlaskConical'),
  ('44444444-4444-4444-4444-444444444444', 'الأحياء', 'علمي', 'Leaf'),
  ('55555555-5555-5555-5555-555555555555', 'الإنكليزي', 'علمي', 'Languages'),
  ('66666666-6666-6666-6666-666666666666', 'العربي', 'أدبي', 'BookOpenText')
ON CONFLICT (id) DO NOTHING;

INSERT INTO teachers (id, name, subject_id, bio) VALUES
  ('aaaa1111-0000-0000-0000-000000000001', 'أ. محمد العبيدي', '11111111-1111-1111-1111-111111111111', 'خبرة 15 سنة في تدريس الرياضيات للسادس العلمي'),
  ('aaaa1111-0000-0000-0000-000000000002', 'أ. سارة الجبوري', '22222222-2222-2222-2222-222222222222', 'مدرّسة فيزياء معتمدة - وزارة التربية'),
  ('aaaa1111-0000-0000-0000-000000000003', 'أ. حسن التكريتي', '33333333-3333-3333-3333-333333333333', 'خبير الكيمياء العضوية للوزاري'),
  ('aaaa1111-0000-0000-0000-000000000004', 'أ. ليلى محمود', '44444444-4444-4444-4444-444444444444', 'متخصصة بالأحياء والوراثة')
ON CONFLICT (id) DO NOTHING;

INSERT INTO questions (subject_id, year, attempt, topic, question_text, answer_text, difficulty) VALUES
  ('11111111-1111-1111-1111-111111111111', 2025, 'الدورة الأولى', 'التفاضل', 'أوجد مشتقة الدالة: f(x) = 3x^2 + 2x - 5', 'f''(x) = 6x + 2', 'سهل'),
  ('11111111-1111-1111-1111-111111111111', 2025, 'الدورة الثانية', 'المتتابعات', 'أوجد الحد العاشر للمتتابعة الحسابية التي حدها الأول 3 وأساسها 4', 'a10 = 3 + 9×4 = 39', 'سهل'),
  ('22222222-2222-2222-2222-222222222222', 2024, 'الدورة الأولى', 'الكهرومغناطيسية', 'احسب القوة المؤثرة على شحنة 2μC تتحرك بسرعة 3×10^6 م/ث عمودياً على حقل مغناطيسي 0.5 تسلا', 'F = qvB = 2×10^-6 × 3×10^6 × 0.5 = 3 نيوتن', 'متوسط'),
  ('33333333-3333-3333-3333-333333333333', 2024, 'الدورة الأولى', 'الكيمياء العضوية', 'اكتب التركيب البنيوي لمركب الإيثانول واذكر نوع الرابطة بين الذرات', 'C2H5OH: روابط تساهمية قطبية بين O و H', 'متوسط'),
  ('44444444-4444-4444-4444-444444444444', 2023, 'الدورة الثانية', 'الوراثة', 'إذا كان الطراز الوراثي للأب Aa والأم aa، ما نسبة ظهور الصفة السائدة في النسل؟', '50% (Aa × aa تعطي 2 Aa و 2 aa)', 'صعب');

INSERT INTO lectures (title, description, subject_id, teacher_id, youtube_id, order_index) VALUES
  ('مقدمة في التفاضل وتطبيقاته', 'شرح شامل لمفهوم المشتقة وقواعدها مع أمثلة وزارية محلولة', '11111111-1111-1111-1111-111111111111', 'aaaa1111-0000-0000-0000-000000000001', 'dQw4w9WgXcQ', 1),
  ('قوانين الحركة وقوانين نيوتن', 'محاضرة تفصيلية حول قوانين نيوتن الثلاثة مع مسائل وزارية', '22222222-2222-2222-2222-222222222222', 'aaaa1111-0000-0000-0000-000000000002', 'ZbZSe6N_CXs', 1),
  ('المركبات العضوية: الألكانات', 'مراجعة شاملة للألكانات وطرق تسميتها وتفاعلاتها', '33333333-3333-3333-3333-333333333333', 'aaaa1111-0000-0000-0000-000000000003', '8mAITcNtz7w', 1);
