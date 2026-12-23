CREATE TYPE "public"."account_role" AS ENUM('Admin', 'Staff');--> statement-breakpoint
CREATE TYPE "public"."account_status" AS ENUM('pending', 'active', 'rejected', 'deactivated');--> statement-breakpoint
CREATE TABLE "academic_years" (
	"id" serial PRIMARY KEY NOT NULL,
	"year_label" text NOT NULL,
	"is_active" boolean DEFAULT false,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "academic_years_year_label_unique" UNIQUE("year_label")
);
--> statement-breakpoint
CREATE TABLE "consolidated_data" (
	"id" serial PRIMARY KEY NOT NULL,
	"academic_year_id" integer NOT NULL,
	"hei_type" text,
	"uii" text,
	"institution_name" text NOT NULL,
	"street" text,
	"municipality_city" text,
	"province" text,
	"faculty_count" integer DEFAULT 0 NOT NULL,
	"degree_type" text,
	"program_name" text NOT NULL,
	"program_code" text,
	"major_name" text,
	"major_code" text,
	"new_students_male" integer DEFAULT 0 NOT NULL,
	"new_students_female" integer DEFAULT 0 NOT NULL,
	"first_year_old_male" integer DEFAULT 0 NOT NULL,
	"first_year_old_female" integer DEFAULT 0 NOT NULL,
	"second_year_male" integer DEFAULT 0 NOT NULL,
	"second_year_female" integer DEFAULT 0 NOT NULL,
	"third_year_male" integer DEFAULT 0 NOT NULL,
	"third_year_female" integer DEFAULT 0 NOT NULL,
	"fourth_year_male" integer DEFAULT 0 NOT NULL,
	"fourth_year_female" integer DEFAULT 0 NOT NULL,
	"fifth_year_male" integer DEFAULT 0 NOT NULL,
	"fifth_year_female" integer DEFAULT 0 NOT NULL,
	"sixth_year_male" integer DEFAULT 0 NOT NULL,
	"sixth_year_female" integer DEFAULT 0 NOT NULL,
	"seventh_year_male" integer DEFAULT 0 NOT NULL,
	"seventh_year_female" integer DEFAULT 0 NOT NULL,
	"subtotal_male" integer DEFAULT 0 NOT NULL,
	"subtotal_female" integer DEFAULT 0 NOT NULL,
	"total_enrollment" integer DEFAULT 0 NOT NULL,
	"graduates_male" integer DEFAULT 0 NOT NULL,
	"graduates_female" integer DEFAULT 0 NOT NULL,
	"total_graduates" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "deans" (
	"id" serial PRIMARY KEY NOT NULL,
	"institution_id" integer NOT NULL,
	"academic_year_id" integer NOT NULL,
	"full_name" text NOT NULL,
	"designation" text,
	"college_assignment" text,
	"baccalaureate" text,
	"masters" text,
	"doctoral" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "enrollments" (
	"id" serial PRIMARY KEY NOT NULL,
	"program_id" integer NOT NULL,
	"new_students_male" integer DEFAULT 0,
	"new_students_female" integer DEFAULT 0,
	"first_year_old_male" integer DEFAULT 0,
	"first_year_old_female" integer DEFAULT 0,
	"second_year_male" integer DEFAULT 0,
	"second_year_female" integer DEFAULT 0,
	"third_year_male" integer DEFAULT 0,
	"third_year_female" integer DEFAULT 0,
	"fourth_year_male" integer DEFAULT 0,
	"fourth_year_female" integer DEFAULT 0,
	"fifth_year_male" integer DEFAULT 0,
	"fifth_year_female" integer DEFAULT 0,
	"sixth_year_male" integer DEFAULT 0,
	"sixth_year_female" integer DEFAULT 0,
	"seventh_year_male" integer DEFAULT 0,
	"seventh_year_female" integer DEFAULT 0,
	"subtotal_male" integer DEFAULT 0,
	"subtotal_female" integer DEFAULT 0,
	"total" integer DEFAULT 0,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "faculty" (
	"id" serial PRIMARY KEY NOT NULL,
	"institution_id" integer NOT NULL,
	"academic_year_id" integer NOT NULL,
	"full_name" text NOT NULL,
	"employment_type" text,
	"gender" text,
	"primary_teaching_discipline" text,
	"highest_degree" text,
	"bachelors_discipline" text,
	"bachelors_code" text,
	"masters_discipline" text,
	"masters_code" text,
	"doctorate_discipline" text,
	"doctorate_code" text,
	"professional_license" text,
	"tenure" text,
	"faculty_rank" text,
	"teaching_load" text,
	"subjects_taught" text,
	"annual_salary" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "graduates" (
	"id" serial PRIMARY KEY NOT NULL,
	"program_id" integer NOT NULL,
	"male" integer DEFAULT 0,
	"female" integer DEFAULT 0,
	"total" integer DEFAULT 0,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "institutions" (
	"id" serial PRIMARY KEY NOT NULL,
	"uii" text,
	"institution_name" text NOT NULL,
	"ownership" text,
	"institutional_type" text,
	"street" text,
	"municipality_city" text,
	"province" text,
	"region" text,
	"postal_code" text,
	"telephone" text,
	"fax" text,
	"head_telephone" text,
	"email" text,
	"website" text,
	"year_established" integer,
	"sec_registration" text,
	"year_granted" integer,
	"year_college_status" integer,
	"year_university_status" integer,
	"institutional_head_name" text,
	"head_title" text,
	"head_education" text,
	"x_coordinate" numeric,
	"y_coordinate" numeric,
	"academic_year_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "institution_former_names" (
	"id" serial PRIMARY KEY NOT NULL,
	"institution_id" integer NOT NULL,
	"former_name" text NOT NULL,
	"year_used" integer
);
--> statement-breakpoint
CREATE TABLE "prc_graduates" (
	"id" serial PRIMARY KEY NOT NULL,
	"institution_id" integer NOT NULL,
	"academic_year_id" integer NOT NULL,
	"student_id" text,
	"date_of_birth" date,
	"last_name" text NOT NULL,
	"first_name" text NOT NULL,
	"middle_name" text,
	"sex" text,
	"date_graduated" date,
	"program_name" text,
	"program_major" text,
	"program_authority" text,
	"authority_number" text,
	"year_granted" integer,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "programs" (
	"id" serial PRIMARY KEY NOT NULL,
	"institution_id" integer NOT NULL,
	"academic_year_id" integer NOT NULL,
	"program_level" text NOT NULL,
	"program_name" text NOT NULL,
	"program_code" text,
	"major_name" text,
	"major_code" text,
	"with_thesis" text,
	"program_status" text,
	"status_year_implemented" integer,
	"authority_category" text,
	"authority_serial" text,
	"authority_year" integer,
	"remarks" text,
	"program_mode" text,
	"program_mode_other" text,
	"normal_length" numeric,
	"program_credit" integer,
	"tuition_per_unit" numeric,
	"program_fee" numeric,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "upload_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"institution_id" integer,
	"academic_year_id" integer NOT NULL,
	"form_type" text NOT NULL,
	"file_name" text,
	"upload_status" text,
	"records_processed" integer DEFAULT 0,
	"error_message" text,
	"uploaded_by" integer NOT NULL,
	"uploaded_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "audit_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"actor" integer,
	"target" text NOT NULL,
	"action" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "account_role" DEFAULT 'Staff' NOT NULL,
	"status" "account_status" DEFAULT 'pending' NOT NULL,
	"reviewed_by" integer,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "consolidated_data" ADD CONSTRAINT "consolidated_data_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deans" ADD CONSTRAINT "deans_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deans" ADD CONSTRAINT "deans_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "faculty" ADD CONSTRAINT "faculty_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "faculty" ADD CONSTRAINT "faculty_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "graduates" ADD CONSTRAINT "graduates_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "institutions" ADD CONSTRAINT "institutions_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "institution_former_names" ADD CONSTRAINT "institution_former_names_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prc_graduates" ADD CONSTRAINT "prc_graduates_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prc_graduates" ADD CONSTRAINT "prc_graduates_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "programs" ADD CONSTRAINT "programs_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "programs" ADD CONSTRAINT "programs_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "upload_logs" ADD CONSTRAINT "upload_logs_institution_id_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "upload_logs" ADD CONSTRAINT "upload_logs_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "upload_logs" ADD CONSTRAINT "upload_logs_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_actor_users_id_fk" FOREIGN KEY ("actor") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_active_year" ON "academic_years" USING btree ("is_active") WHERE is_active;--> statement-breakpoint
CREATE INDEX "consolidated_data_academic_year_id_index" ON "consolidated_data" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "deans_institution_id_index" ON "deans" USING btree ("institution_id");--> statement-breakpoint
CREATE INDEX "deans_academic_year_id_index" ON "deans" USING btree ("academic_year_id");--> statement-breakpoint
CREATE UNIQUE INDEX "enrollments_program_id_index" ON "enrollments" USING btree ("program_id");--> statement-breakpoint
CREATE INDEX "faculty_institution_id_index" ON "faculty" USING btree ("institution_id");--> statement-breakpoint
CREATE INDEX "faculty_academic_year_id_index" ON "faculty" USING btree ("academic_year_id");--> statement-breakpoint
CREATE UNIQUE INDEX "graduates_program_id_index" ON "graduates" USING btree ("program_id");--> statement-breakpoint
CREATE INDEX "institutions_academic_year_id_index" ON "institutions" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "institution_former_names_institution_id_index" ON "institution_former_names" USING btree ("institution_id");--> statement-breakpoint
CREATE INDEX "prc_graduates_institution_id_index" ON "prc_graduates" USING btree ("institution_id");--> statement-breakpoint
CREATE INDEX "prc_graduates_academic_year_id_index" ON "prc_graduates" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "programs_institution_id_index" ON "programs" USING btree ("institution_id");--> statement-breakpoint
CREATE INDEX "programs_academic_year_id_index" ON "programs" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "upload_logs_institution_id_index" ON "upload_logs" USING btree ("institution_id");--> statement-breakpoint
CREATE INDEX "upload_logs_academic_year_id_index" ON "upload_logs" USING btree ("academic_year_id");--> statement-breakpoint
CREATE INDEX "upload_logs_uploaded_by_index" ON "upload_logs" USING btree ("uploaded_by");