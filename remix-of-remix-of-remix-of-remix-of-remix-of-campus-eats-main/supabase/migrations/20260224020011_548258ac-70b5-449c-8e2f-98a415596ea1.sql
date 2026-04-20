-- Create students table for authorized users
CREATE TABLE public.students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  year TEXT NOT NULL,
  department TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- No direct SELECT access (use edge function for auth)
CREATE POLICY "No direct access to students"
  ON public.students FOR SELECT
  USING (false);

-- Create a public view without password_hash
CREATE VIEW public.students_public
WITH (security_invoker=on) AS
  SELECT id, name, email, year, department, role, created_at
  FROM public.students;