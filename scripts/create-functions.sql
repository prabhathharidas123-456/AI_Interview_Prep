-- Function to increment user stats
CREATE OR REPLACE FUNCTION increment_user_stats(
  user_id UUID,
  time_spent INTEGER DEFAULT 0,
  is_correct BOOLEAN DEFAULT FALSE
)
RETURNS VOID AS $$
BEGIN
  UPDATE user_profiles 
  SET 
    questions_attempted = questions_attempted + 1,
    questions_correct = CASE WHEN is_correct THEN questions_correct + 1 ELSE questions_correct END,
    total_time_spent = total_time_spent + time_spent,
    updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
