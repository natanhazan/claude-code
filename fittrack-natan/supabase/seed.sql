-- =============================================
-- FitTrack Natán — Seed Data
-- Ejecutar DESPUÉS de schema.sql
-- =============================================

-- Usuario Natán (UUID fijo para la app)
insert into users (id, name, weight_kg, goal_calories_training, goal_calories_rest, goal_protein_g, goal_water_ml, travel_date, medical_notes)
values (
  '00000000-0000-0000-0000-000000000001',
  'Natán',
  78,
  2100,
  1950,
  170,
  3000,
  '2026-07-24',
  'Síndrome de Gilbert — hidratación crítica'
) on conflict (id) do nothing;

-- Peso inicial
insert into weight_history (user_id, weight_kg)
values ('00000000-0000-0000-0000-000000000001', 78);

-- =============================================
-- RUTINAS
-- =============================================
with push_routine as (
  insert into routines (id, name, day_label, color) values
  ('10000000-0000-0000-0000-000000000001', 'PUSH', 'Lunes · Pecho, Hombros, Tríceps', '#e94560')
  on conflict do nothing returning id
),
pull_routine as (
  insert into routines (id, name, day_label, color) values
  ('10000000-0000-0000-0000-000000000002', 'PULL', 'Miércoles · Espalda, Bíceps', '#0f3460')
  on conflict do nothing returning id
),
legs_routine as (
  insert into routines (id, name, day_label, color) values
  ('10000000-0000-0000-0000-000000000003', 'LEGS', 'Viernes / Sábado · Piernas, Glúteos', '#2d6a4f')
  on conflict do nothing returning id
),
upper_routine as (
  insert into routines (id, name, day_label, color) values
  ('10000000-0000-0000-0000-000000000004', 'UPPER FUERZA', 'Opcional · Fuerza general', '#e76f51')
  on conflict do nothing returning id
)
select 1;

-- =============================================
-- EJERCICIOS PUSH
-- =============================================
insert into exercises (id, routine_id, name, muscle_group, type, sets, reps_target, order_index) values
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Press banca plano', 'Pecho', 'compound', 4, '8-10', 1),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Press militar mancuernas', 'Hombros', 'compound', 4, '8-10', 2),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'Press inclinado barra', 'Pecho', 'compound', 4, '10-12', 3),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'Elevaciones laterales', 'Hombros', 'isolation', 4, '10-12', 4),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 'Fondos en paralelas', 'Tríceps', 'compound', 3, '10-12', 5),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000001', 'Pájaros posteriores', 'Hombros', 'isolation', 3, '10-12', 6),
('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000001', 'Extensión tríceps polea', 'Tríceps', 'isolation', 3, '12-15', 7),
('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000001', 'Apertura en máquina peck deck', 'Pecho', 'isolation', 3, '12-15', 8)
on conflict do nothing;

-- Supersets PUSH
insert into supersets (routine_id, exercise_a_id, exercise_b_id, order_index) values
('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 1),
('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000004', 2),
('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000006', 3),
('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000007', '20000000-0000-0000-0000-000000000008', 4)
on conflict do nothing;

-- =============================================
-- EJERCICIOS PULL
-- =============================================
insert into exercises (id, routine_id, name, muscle_group, type, sets, reps_target, order_index) values
('20000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000002', 'Dominadas', 'Espalda', 'compound', 4, '6-10', 1),
('20000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000002', 'Curl barra', 'Bíceps', 'isolation', 4, '6-10', 2),
('20000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000002', 'Remo con barra', 'Espalda', 'compound', 4, '8-10', 3),
('20000000-0000-0000-0000-000000000014', '10000000-0000-0000-0000-000000000002', 'Curl martillo', 'Bíceps', 'isolation', 4, '8-10', 4),
('20000000-0000-0000-0000-000000000015', '10000000-0000-0000-0000-000000000002', 'Jalón al pecho', 'Espalda', 'compound', 3, '10-12', 5),
('20000000-0000-0000-0000-000000000016', '10000000-0000-0000-0000-000000000002', 'Face pull', 'Hombros', 'isolation', 3, '10-12', 6),
('20000000-0000-0000-0000-000000000017', '10000000-0000-0000-0000-000000000002', 'Remo en polea baja', 'Espalda', 'compound', 3, '12', 7),
('20000000-0000-0000-0000-000000000018', '10000000-0000-0000-0000-000000000002', 'Curl concentrado', 'Bíceps', 'isolation', 3, '12', 8)
on conflict do nothing;

insert into supersets (routine_id, exercise_a_id, exercise_b_id, order_index) values
('10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000011', '20000000-0000-0000-0000-000000000012', 1),
('10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000013', '20000000-0000-0000-0000-000000000014', 2),
('10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000015', '20000000-0000-0000-0000-000000000016', 3),
('10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000017', '20000000-0000-0000-0000-000000000018', 4)
on conflict do nothing;

-- =============================================
-- EJERCICIOS LEGS
-- =============================================
insert into exercises (id, routine_id, name, muscle_group, type, sets, reps_target, order_index) values
('20000000-0000-0000-0000-000000000021', '10000000-0000-0000-0000-000000000003', 'Sentadilla barra', 'Piernas', 'compound', 4, '6-10', 1),
('20000000-0000-0000-0000-000000000022', '10000000-0000-0000-0000-000000000003', 'Peso muerto rumano', 'Isquios', 'compound', 4, '6-10', 2),
('20000000-0000-0000-0000-000000000023', '10000000-0000-0000-0000-000000000003', 'Prensa 45°', 'Piernas', 'compound', 4, '12-15', 3),
('20000000-0000-0000-0000-000000000024', '10000000-0000-0000-0000-000000000003', 'Encogimientos con barra trapecio', 'Trapecio', 'isolation', 4, '12-15', 4),
('20000000-0000-0000-0000-000000000025', '10000000-0000-0000-0000-000000000003', 'Curl femoral tumbado', 'Isquios', 'isolation', 3, '12-15', 5),
('20000000-0000-0000-0000-000000000026', '10000000-0000-0000-0000-000000000003', 'Pantorrillas de pie', 'Pantorrillas', 'isolation', 3, '12-15', 6)
on conflict do nothing;

insert into supersets (routine_id, exercise_a_id, exercise_b_id, order_index) values
('10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000021', '20000000-0000-0000-0000-000000000022', 1),
('10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000023', '20000000-0000-0000-0000-000000000024', 2),
('10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000025', '20000000-0000-0000-0000-000000000026', 3)
on conflict do nothing;

-- =============================================
-- EJERCICIOS UPPER FUERZA
-- =============================================
insert into exercises (id, routine_id, name, muscle_group, type, sets, reps_target, order_index) values
('20000000-0000-0000-0000-000000000031', '10000000-0000-0000-0000-000000000004', 'Press banca barra', 'Pecho', 'compound', 5, '5', 1),
('20000000-0000-0000-0000-000000000032', '10000000-0000-0000-0000-000000000004', 'Remo Pendlay', 'Espalda', 'compound', 5, '5', 2),
('20000000-0000-0000-0000-000000000033', '10000000-0000-0000-0000-000000000004', 'Press militar barra', 'Hombros', 'compound', 4, '5-6', 3),
('20000000-0000-0000-0000-000000000034', '10000000-0000-0000-0000-000000000004', 'Dominadas lastradas', 'Espalda', 'compound', 4, '5-6', 4),
('20000000-0000-0000-0000-000000000035', '10000000-0000-0000-0000-000000000004', 'Fondos lastrados', 'Tríceps', 'compound', 3, '6-8', 5),
('20000000-0000-0000-0000-000000000036', '10000000-0000-0000-0000-000000000004', 'Curl barra pesado', 'Bíceps', 'compound', 3, '6-8', 6)
on conflict do nothing;

insert into supersets (routine_id, exercise_a_id, exercise_b_id, order_index) values
('10000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000031', '20000000-0000-0000-0000-000000000032', 1),
('10000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000033', '20000000-0000-0000-0000-000000000034', 2),
('10000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000035', '20000000-0000-0000-0000-000000000036', 3)
on conflict do nothing;

-- =============================================
-- EXERCISE BANK
-- =============================================
insert into exercise_bank (muscle_group, exercise_name, type, equipment, difficulty) values
-- Bíceps
('Bíceps', 'Curl barra', 'isolation', 'barra', 'principiante'),
('Bíceps', 'Curl martillo', 'isolation', 'mancuernas', 'principiante'),
('Bíceps', 'Curl en polea', 'isolation', 'polea', 'principiante'),
('Bíceps', 'Curl scott', 'isolation', 'barra/mancuernas', 'intermedio'),
('Bíceps', 'Curl concentrado', 'isolation', 'mancuernas', 'principiante'),
('Bíceps', 'Curl inverso', 'isolation', 'barra', 'intermedio'),
-- Tríceps
('Tríceps', 'Extensión polea', 'isolation', 'polea', 'principiante'),
('Tríceps', 'Press francés', 'isolation', 'barra', 'intermedio'),
('Tríceps', 'Fondos', 'compound', 'paralelas', 'intermedio'),
('Tríceps', 'Patada de tríceps', 'isolation', 'mancuernas', 'principiante'),
('Tríceps', 'Extensión sobre cabeza', 'isolation', 'mancuernas/polea', 'principiante'),
-- Hombros
('Hombros', 'Elevaciones laterales', 'isolation', 'mancuernas', 'principiante'),
('Hombros', 'Pájaros posteriores', 'isolation', 'mancuernas', 'principiante'),
('Hombros', 'Press Arnold', 'compound', 'mancuernas', 'intermedio'),
('Hombros', 'Face pull', 'isolation', 'polea', 'principiante'),
('Hombros', 'Elevaciones frontales', 'isolation', 'mancuernas/barra', 'principiante'),
-- Espalda
('Espalda', 'Remo en polea baja', 'compound', 'polea', 'principiante'),
('Espalda', 'Pullover', 'isolation', 'mancuernas/polea', 'intermedio'),
('Espalda', 'Remo con mancuerna', 'compound', 'mancuernas', 'principiante'),
('Espalda', 'Rack pull', 'compound', 'barra', 'avanzado'),
-- Pecho
('Pecho', 'Apertura máquina', 'isolation', 'máquina', 'principiante'),
('Pecho', 'Aperturas con mancuernas', 'isolation', 'mancuernas', 'principiante'),
('Pecho', 'Pullover pecho', 'isolation', 'mancuernas', 'intermedio'),
('Pecho', 'Press declinado', 'compound', 'barra/mancuernas', 'intermedio')
on conflict do nothing;

-- =============================================
-- PLAN DE COMIDAS — ENTRENAMIENTO TARDE
-- =============================================
insert into meal_plans (user_id, day_type, meal_name, meal_order, calories, protein_g, carbs_g, fat_g, options) values
('00000000-0000-0000-0000-000000000001', 'entrenamiento_tarde', 'Desayuno', 1, 450, 35, 50, 12,
  '{"A": "Avena 70g + 2 huevos + 1 banana + proteína en polvo", "B": "Yogur griego 200g + granola 40g + frutos rojos + nueces 20g", "C": "Tostadas 2 + pavo 100g + huevos revueltos 2 + aguacate 50g"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'entrenamiento_tarde', 'Almuerzo', 2, 600, 55, 60, 15,
  '{"A": "Pollo 200g + arroz 80g + ensalada grande + AOVE", "B": "Carne magra 180g + papa 200g + verduras asadas", "C": "Atún 2 latas + pasta integral 80g + tomate + aceite"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'entrenamiento_tarde', 'Snack pre-entrenamiento', 3, 300, 20, 40, 6,
  '{"A": "Fruta + proteína en polvo 30g", "B": "Pan integral 2 + pavo 80g + queso bajo en grasa", "C": "Arroz cakes 4 + mantequilla de maní 20g + proteína en polvo"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'entrenamiento_tarde', 'Post-entrenamiento', 4, 350, 40, 35, 5,
  '{"A": "Proteína en polvo 40g + banana + leche desnatada", "B": "Queso cottage 250g + miel + fruta", "C": "Huevos 3 + tostadas 2 + fruta"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'entrenamiento_tarde', 'Cena', 5, 500, 45, 35, 18,
  '{"A": "Salmón 200g + batata 150g + verduras al vapor", "B": "Pechuga 200g + quinoa 80g + espárragos", "C": "Merluza 250g + arroz 70g + ensalada"}'::jsonb);

-- =============================================
-- PLAN DE COMIDAS — ENTRENAMIENTO MEDIODÍA
-- =============================================
insert into meal_plans (user_id, day_type, meal_name, meal_order, calories, protein_g, carbs_g, fat_g, options) values
('00000000-0000-0000-0000-000000000001', 'entrenamiento_mediodia', 'Desayuno', 1, 500, 40, 55, 12,
  '{"A": "Avena 80g + proteína + 2 huevos + fruta", "B": "Tostadas 3 + pavo 120g + huevos 2 + aguacate", "C": "Yogur griego 200g + muesli 50g + proteína 20g"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'entrenamiento_mediodia', 'Pre-entrenamiento', 2, 250, 15, 35, 5,
  '{"A": "Fruta + proteína 20g", "B": "Pan + mermelada + yogur", "C": "Arroz cakes + plátano"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'entrenamiento_mediodia', 'Post-entrenamiento / Almuerzo', 3, 650, 60, 65, 15,
  '{"A": "Pollo 220g + arroz 100g + verduras + AOVE", "B": "Carne 200g + papa 250g + ensalada", "C": "Atún 200g + pasta 90g + tomate"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'entrenamiento_mediodia', 'Merienda', 4, 350, 30, 35, 10,
  '{"A": "Proteína en polvo + frutos secos 30g + fruta", "B": "Queso cottage + arroz cakes + fruta", "C": "Huevos duros 3 + fruta + nueces"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'entrenamiento_mediodia', 'Cena', 5, 450, 40, 30, 18,
  '{"A": "Salmón 200g + verduras al horno + aguacate", "B": "Pechuga 180g + brócoli + batata 100g", "C": "Huevos 3 + espárragos + tostadas 1"}'::jsonb);

-- =============================================
-- PLAN DE COMIDAS — DESCANSO
-- =============================================
insert into meal_plans (user_id, day_type, meal_name, meal_order, calories, protein_g, carbs_g, fat_g, options) values
('00000000-0000-0000-0000-000000000001', 'descanso', 'Desayuno', 1, 400, 35, 40, 12,
  '{"A": "Huevos revueltos 3 + aguacate + tostada integral", "B": "Yogur griego 200g + frutos secos + fruta", "C": "Avena 60g + proteína 20g + fruta"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'descanso', 'Almuerzo', 2, 550, 50, 45, 18,
  '{"A": "Pollo 200g + ensalada grande + aceite oliva + arroz 60g", "B": "Salmón 180g + quinoa 70g + verduras", "C": "Carne magra 180g + brócoli + papa 150g"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'descanso', 'Snack', 3, 250, 25, 20, 8,
  '{"A": "Queso cottage 200g + fruta", "B": "Proteína en polvo + leche + banana", "C": "Huevos duros 2 + fruta + nueces 15g"}'::jsonb),
('00000000-0000-0000-0000-000000000001', 'descanso', 'Cena', 4, 500, 45, 35, 18,
  '{"A": "Merluza 250g + batata 120g + ensalada", "B": "Pechuga 200g + arroz 60g + brócoli", "C": "Atún 180g + huevo 2 + tostadas 2 + aguacate"}'::jsonb);

-- =============================================
-- LISTA DE COMPRAS — SEMANA ACTUAL
-- =============================================
insert into shopping_list_items (user_id, week_start_date, ingredient, category, quantity, unit) values
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Pechuga de pollo', 'Proteínas', 2.5, 'kg'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Salmón', 'Proteínas', 800, 'g'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Merluza', 'Proteínas', 1, 'kg'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Carne magra', 'Proteínas', 1, 'kg'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Atún en lata', 'Proteínas', 14, 'latas'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Huevos', 'Proteínas', 28, 'unidades'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Proteína en polvo', 'Suplementos', 1, 'bote'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Yogur griego', 'Lácteos', 1400, 'g'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Queso cottage', 'Lácteos', 500, 'g'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Arroz integral', 'Carbohidratos', 1, 'kg'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Avena', 'Carbohidratos', 700, 'g'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Pasta integral', 'Carbohidratos', 500, 'g'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Pan integral', 'Carbohidratos', 2, 'paquetes'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Batata', 'Carbohidratos', 2, 'kg'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Papa', 'Carbohidratos', 1.5, 'kg'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Brócoli', 'Verduras', 1, 'kg'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Espárragos', 'Verduras', 500, 'g'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Lechuga/Rúcula', 'Verduras', 400, 'g'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Tomate', 'Verduras', 1, 'kg'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Aguacate', 'Grasas', 7, 'unidades'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Aceite de oliva virgen extra', 'Grasas', 1, 'botella'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Nueces / frutos secos', 'Grasas', 200, 'g'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Mantequilla de maní', 'Grasas', 1, 'bote'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Banana', 'Frutas', 14, 'unidades'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Manzana/Pera', 'Frutas', 7, 'unidades'),
('00000000-0000-0000-0000-000000000001', date_trunc('week', current_date)::date, 'Frutos rojos congelados', 'Frutas', 500, 'g')
on conflict do nothing;

-- =============================================
-- CICLO 1 — Inicial
-- =============================================
insert into training_cycles (user_id, cycle_number, duration_weeks, start_date, completed) values
('00000000-0000-0000-0000-000000000001', 1, 8, current_date, false)
on conflict do nothing;
