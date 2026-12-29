CREATE TABLE `lots` (
	`id` text PRIMARY KEY NOT NULL,
	`seller` text NOT NULL,
	`item` integer NOT NULL,
	`price` integer NOT NULL,
	`state` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`uid` text PRIMARY KEY NOT NULL,
	`body` text NOT NULL,
	`rev` integer NOT NULL,
	`score` integer NOT NULL,
	`tag` text NOT NULL,
	`zone` integer NOT NULL
);
