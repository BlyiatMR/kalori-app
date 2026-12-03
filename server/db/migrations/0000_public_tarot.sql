CREATE TABLE `entries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`food_id` integer,
	`nama` text NOT NULL,
	`kategori` text DEFAULT 'makanan' NOT NULL,
	`kalori` integer NOT NULL,
	`porsi` real DEFAULT 1 NOT NULL,
	`jenis_makan` text NOT NULL,
	`tanggal` text NOT NULL,
	`waktu` text NOT NULL,
	`gula_g` real,
	`protein_g` real,
	`karbo_g` real,
	`lemak_g` real,
	`dibuat_pada` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`food_id`) REFERENCES `foods`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `entries_user_tanggal_idx` ON `entries` (`user_id`,`tanggal`);--> statement-breakpoint
CREATE TABLE `food_favorites` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`food_id` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`food_id`) REFERENCES `foods`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `food_favorites_user_food_idx` ON `food_favorites` (`user_id`,`food_id`);--> statement-breakpoint
CREATE TABLE `foods` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer,
	`nama` text NOT NULL,
	`kategori` text DEFAULT 'makanan' NOT NULL,
	`kalori_per_porsi` integer NOT NULL,
	`porsi_label` text DEFAULT '1 porsi' NOT NULL,
	`gula_g` real,
	`protein_g` real,
	`karbo_g` real,
	`lemak_g` real,
	`favorit` integer DEFAULT false NOT NULL,
	`perkiraan` integer DEFAULT false NOT NULL,
	`dibuat_pada` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `goals` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`target_kalori` integer DEFAULT 2000 NOT NULL,
	`usia` integer,
	`jenis_kelamin` text,
	`tinggi_cm` real,
	`berat_kg` real,
	`target_berat_kg` real,
	`aktivitas` text,
	`tujuan` text,
	`diperbarui_pada` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `goals_user_idx` ON `goals` (`user_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`nama` text NOT NULL,
	`zona_waktu` text DEFAULT 'Asia/Jakarta' NOT NULL,
	`satuan_berat` text DEFAULT 'kg' NOT NULL,
	`tampilkan_air` integer DEFAULT true NOT NULL,
	`target_air_gelas` integer DEFAULT 8 NOT NULL,
	`target_gula_g` integer DEFAULT 50 NOT NULL,
	`tema` text DEFAULT 'light' NOT NULL,
	`dibuat_pada` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `water_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`tanggal` text NOT NULL,
	`gelas` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `water_logs_user_tanggal_idx` ON `water_logs` (`user_id`,`tanggal`);--> statement-breakpoint
CREATE TABLE `weights` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`tanggal` text NOT NULL,
	`berat_kg` real NOT NULL,
	`dibuat_pada` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `weights_user_tanggal_idx` ON `weights` (`user_id`,`tanggal`);