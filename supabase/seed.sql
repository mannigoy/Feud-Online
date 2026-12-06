-- Feud Online: 16 questions with their answers and points.
-- The answers and points are made up for the game, not a real survey.
-- Run once in the SQL Editor, after schema.sql. Running it again adds the questions twice.

with q as (
  insert into feud.questions (text) values ('Name something people bring to the beach.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Towel', 32),
  (2, 'Sunscreen', 24),
  (3, 'Umbrella', 14),
  (4, 'Food', 12),
  (5, 'Ball', 8),
  (6, 'Swimsuit', 6)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name a popular Filipino breakfast food.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Tapsilog', 30),
  (2, 'Pandesal', 25),
  (3, 'Longganisa', 15),
  (4, 'Champorado', 12),
  (5, 'Tocino', 10),
  (6, 'Arroz caldo', 5)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name something you do before going to sleep.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Brush teeth', 34),
  (2, 'Pray', 20),
  (3, 'Check phone', 18),
  (4, 'Shower', 12),
  (5, 'Set alarm', 10),
  (6, 'Read', 4)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name a reason students are late for class.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Traffic', 40),
  (2, 'Woke up late', 28),
  (3, 'Rain', 12),
  (4, 'No ride', 9),
  (5, 'Breakfast', 6),
  (6, 'Forgot something', 4)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name something you find in a classroom.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Whiteboard', 30),
  (2, 'Chairs', 24),
  (3, 'Desks', 18),
  (4, 'Teacher', 12),
  (5, 'Clock', 8),
  (6, 'Electric fan', 6)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name a fruit that is yellow.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Banana', 45),
  (2, 'Mango', 30),
  (3, 'Pineapple', 12),
  (4, 'Lemon', 7),
  (5, 'Jackfruit', 4)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name something people do on their phone.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Social media', 36),
  (2, 'Text', 22),
  (3, 'Call', 15),
  (4, 'Games', 13),
  (5, 'Photos', 9),
  (6, 'Music', 5)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name an animal you might see on a farm.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Cow', 30),
  (2, 'Chicken', 26),
  (3, 'Pig', 20),
  (4, 'Carabao', 12),
  (5, 'Goat', 8),
  (6, 'Horse', 4)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name something you see at Christmas in the Philippines.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Parol', 30),
  (2, 'Noche Buena', 22),
  (3, 'Simbang Gabi', 18),
  (4, 'Lechon', 14),
  (5, 'Caroling', 10),
  (6, 'Ham', 6)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name a reason to stay home sick.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Fever', 38),
  (2, 'Headache', 20),
  (3, 'Flu', 16),
  (4, 'Stomachache', 12),
  (5, 'Toothache', 8),
  (6, 'Cough', 6)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name a popular sport.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Basketball', 48),
  (2, 'Volleyball', 18),
  (3, 'Boxing', 12),
  (4, 'Badminton', 10),
  (5, 'Football', 8),
  (6, 'Billiards', 4)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name something you pack for a trip.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Clothes', 30),
  (2, 'Phone', 24),
  (3, 'Charger', 16),
  (4, 'Toothbrush', 12),
  (5, 'Money', 10),
  (6, 'Camera', 8)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name a common car color.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'White', 30),
  (2, 'Black', 28),
  (3, 'Silver', 16),
  (4, 'Red', 12),
  (5, 'Gray', 8),
  (6, 'Blue', 6)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name something that has keys.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Keyboard', 36),
  (2, 'Piano', 30),
  (3, 'Car', 18),
  (4, 'Lock', 10),
  (5, 'Typewriter', 6)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name a place where you wait in line.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Bank', 30),
  (2, 'Grocery', 22),
  (3, 'Terminal', 16),
  (4, 'Hospital', 12),
  (5, 'Fast food', 12),
  (6, 'Post office', 8)
) as a (rank, text, points);

with q as (
  insert into feud.questions (text) values ('Name a food at a Filipino birthday party.') returning id
)
insert into feud.answers (question_id, rank, text, points)
select q.id, a.rank, a.text, a.points from q, (values
  (1, 'Spaghetti', 32),
  (2, 'Cake', 30),
  (3, 'Pancit', 16),
  (4, 'Ice cream', 10),
  (5, 'Hotdog', 8),
  (6, 'Fried chicken', 4)
) as a (rank, text, points);
