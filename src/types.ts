export type Profile = {
  id: string;
  full_name: string | null;
  home_city: string | null;
  timezone: string | null;
}

export type Person = {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  city: string | null;
  where_met: string | null;
  first_met_date: string | null;
  last_interaction_date: string | null;
  interaction_count: number;
  context: string | null;
  follow_up_needed: string | null;
  notes: string | null;
  tags: string[];
}

export type Task = {
  id: string;
  title: string;
  due_date: string | null;
  due_time: string | null;
  priority: 'low' | 'medium' | 'high';
  status: 'not_started' | 'in_progress' | 'done' | 'cancelled';
  notes: string | null;
  related_person_id: string | null;
}

export type DiaryEntry = {
  id: string;
  date: string;
  city: string | null;
  title: string | null;
  summary: string | null;
  places: string | null;
  completed_tasks: string | null;
  people_mentioned: string | null;
}
