import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://qdtubddvyprdtoeqgity.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkdHViZGR2eXByZHRvZXFnaXR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4ODg3ODAsImV4cCI6MjA5NTQ2NDc4MH0.EB96nlGYvkyHMDY9MueH5L0fyHQQtw_oFZT4VAQinbk";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
