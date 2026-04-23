-- =============================================
-- FitTrack Natán — Schema completo
-- =============================================

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text,
  weight_kg numeric,
  goal_calories_training int,
  goal_calories_rest int,
  goal_protein_g int,
  goal_water_ml int,
  travel_date date,
  medical_notes text,
  created_at timestamptz default now()
);

create table if not exists weight_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  weight_kg numeric,
  recorded_at timestamptz default now()
);

create table if not exists routines (
  id uuid primary key default gen_random_uuid(),
  name text,
  day_label text,
  color text,
  is_active boolean default true
);

create table if not exists exercises (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid references routines(id),
  name text,
  muscle_group text,
  type text,
  sets int,
  reps_target text,
  order_index int,
  is_active boolean default true
);

create table if not exists supersets (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid references routines(id),
  exercise_a_id uuid references exercises(id),
  exercise_b_id uuid references exercises(id),
  order_index int
);

create table if not exists exercise_bank (
  id uuid primary key default gen_random_uuid(),
  muscle_group text,
  exercise_name text,
  type text,
  equipment text,
  difficulty text
);

create table if not exists training_cycles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  cycle_number int,
  duration_weeks int,
  start_date date,
  end_date date,
  routine_snapshot jsonb,
  treiny_notes text,
  completed boolean default false
);

create table if not exists workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  routine_id uuid references routines(id),
  cycle_id uuid references training_cycles(id),
  date date,
  duration_minutes int,
  completed boolean default false,
  notes text
);

create table if not exists set_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references workout_sessions(id),
  exercise_id uuid references exercises(id),
  set_number int,
  weight_kg numeric,
  reps_completed int,
  completed_at timestamptz default now()
);

create table if not exists progression_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  exercise_id uuid references exercises(id),
  suggested_weight_kg numeric,
  based_on_sessions jsonb,
  shown_at timestamptz,
  accepted boolean
);

create table if not exists meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  day_type text,
  meal_name text,
  meal_order int,
  calories int,
  protein_g int,
  carbs_g int,
  fat_g int,
  options jsonb
);

create table if not exists daily_nutrition_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  date date,
  meal_name text,
  calories int,
  protein_g int,
  carbs_g int,
  fat_g int,
  is_plan_meal boolean,
  is_extra boolean,
  photo_url text,
  notes text
);

create table if not exists water_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  date date,
  amount_ml int,
  logged_at timestamptz default now()
);

create table if not exists shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  week_start_date date,
  ingredient text,
  category text,
  quantity numeric,
  unit text,
  checked boolean default false
);

create table if not exists ai_chat_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  role text,
  content text,
  created_at timestamptz default now(),
  applied_changes jsonb
);

create table if not exists plan_mutations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  mutation_type text,
  entity text,
  previous_value jsonb,
  new_value jsonb,
  treiny_reasoning text,
  applied_at timestamptz default now(),
  reverted_at timestamptz
);
