import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const initialState = {
  email: '',
  password: '',
};

function LoginPage() {
  const [values, setValues] = useState(initialState);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await login(values);
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthForm
      title="Welcome back"
      subtitle="Log in to review what matters most today."
      fields={[
        {
          name: 'email',
          label: 'Email',
          type: 'email',
          placeholder: 'demo@studentassistant.com',
          autoComplete: 'email',
        },
        {
          name: 'password',
          label: 'Password',
          type: 'password',
          placeholder: 'Enter your password',
          autoComplete: 'current-password',
        },
      ]}
      values={values}
      onChange={onChange}
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
      submitLabel="Log in"
      error={error}
      footer={
        <p>
          Need an account? <Link to="/register">Create one</Link>
        </p>
      }
    />
  );
}

export default LoginPage;

