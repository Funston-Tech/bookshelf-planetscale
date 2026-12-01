INSERT INTO books (id, title, author, status, rating, added_at) VALUES
  (1, 'The Left Hand of Darkness', 'Ursula K. Le Guin', 'finished', 5, '2026-05-23 09:00:00.000'),
  (2, 'Piranesi', 'Susanna Clarke', 'reading', NULL, '2026-07-01 09:00:00.000'),
  (3, 'The Order of Time', 'Carlo Rovelli', 'want-to-read', NULL, '2026-07-13 09:00:00.000'),
  (4, 'Station Eleven', 'Emily St. John Mandel', 'want-to-read', NULL, '2026-07-19 09:00:00.000')
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  author = VALUES(author),
  status = VALUES(status),
  rating = VALUES(rating),
  added_at = VALUES(added_at);

INSERT INTO notes (id, book_id, body, page, created_at) VALUES
  (1, 1, 'The winter setting does so much work here.', 48, '2026-05-25 09:00:00.000'),
  (2, 1, 'Ended up rereading the last three chapters.', NULL, '2026-05-28 09:00:00.000'),
  (3, 2, 'Keeping a list of the statues as they come up.', 32, '2026-07-03 09:00:00.000')
ON DUPLICATE KEY UPDATE
  book_id = VALUES(book_id),
  body = VALUES(body),
  page = VALUES(page),
  created_at = VALUES(created_at);
