SELECT setval('users_id_seq', GREATEST((SELECT MAX(id) FROM users), (SELECT last_value FROM users_id_seq)), true);
SELECT setval('accounts_id_seq', GREATEST((SELECT MAX(id) FROM accounts), (SELECT last_value FROM accounts_id_seq)), true);
SELECT setval('transactions_id_seq', GREATEST((SELECT MAX(id) FROM transactions), (SELECT last_value FROM transactions_id_seq)), true);
