import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const initialState = {
  name: '',
  email: '',
  password: '',
};

function RegisterPage() {
  const [values, setValues] = useState(initialState);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const onChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await register(values);
      navigate('/dashboard', { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthForm
      title="Create your account"
      subtitle="Start organizing classes, deadlines, and your next best task."
      fields={[
        {
          name: 'name',
          label: 'Full name',
          type: 'text',
          placeholder: 'Taylor Student',
          autoComplete: 'name',
        },
        {
          name: 'email',
          label: 'Email',
          type: 'email',
          placeholder: 'you@example.com',
          autoComplete: 'email',
        },
        {
          name: 'password',
          label: 'Password',
          type: 'password',
          placeholder: 'At least 8 characters',
          autoComplete: 'new-password',
        },
      ]}
      values={values}
      onChange={onChange}
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
      submitLabel="Create account"
      error={error}
      footer={
        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      }
    />
  );
}

export default RegisterPage;
