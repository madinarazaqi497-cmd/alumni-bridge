-- CSE8603 | MADINA RAZAQI | 2877911 | niche-14
-- Sample data. All people are invented. Every demo account has the password: demo12345

INSERT INTO users (full_name, email, password_hash, role) VALUES
  ('Aigerim Nurlanovna', 'aigerim@example.com', '$2a$10$IfK3lmjuTxkailnZ3R7Ij.vqBR0vtilLwF2oDvH4jk8VBQuWplqAq', 'alumnus'),
  ('Daniyar Seitkali',   'daniyar@example.com', '$2a$10$IfK3lmjuTxkailnZ3R7Ij.vqBR0vtilLwF2oDvH4jk8VBQuWplqAq', 'alumnus'),
  ('Zarina Abenova',     'zarina@example.com',  '$2a$10$IfK3lmjuTxkailnZ3R7Ij.vqBR0vtilLwF2oDvH4jk8VBQuWplqAq', 'alumnus'),
  ('Demo Student',       'student@example.com', '$2a$10$IfK3lmjuTxkailnZ3R7Ij.vqBR0vtilLwF2oDvH4jk8VBQuWplqAq', 'student'),
  ('Timur Student',      'timur@example.com',   '$2a$10$IfK3lmjuTxkailnZ3R7Ij.vqBR0vtilLwF2oDvH4jk8VBQuWplqAq', 'student');

INSERT INTO alumni (user_id, grad_year, company, position, fields, about, open_slots) VALUES
  (1, 2019, 'Steppe Pay',  'Senior Backend Engineer', '{backend,career}',        'Java and Go services. Happy to review CVs and talk about first jobs.', 3),
  (2, 2017, 'Altyn Soft',  'Engineering Manager',     '{leadership,interviews}', 'Ran 200+ technical interviews. Mock interviews on request.', 2),
  (3, 2021, 'Apple Town Studio', 'Product Designer',  '{design,frontend}',       'UX research, Figma, portfolio feedback.', 0);

INSERT INTO asks (alumnus_id, student_id, goal, format, message, stage, reply) VALUES
  (1, 4, 'cv-review',      'online',    'Could you look at my CV before internship season?',       'pending',   ''),
  (2, 5, 'mock-interview', 'on-campus', 'I have my first technical interview soon and want to practise.', 'accepted', 'Sure, let us meet on Friday.'),
  (3, 4, 'project-feedback', 'chat',    'Can you give feedback on the design of my web project?',  'completed', 'Nice work, good colours!');
