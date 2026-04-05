function AuthForm({
  title,
  subtitle,
  fields,
  values,
  onChange,
  onSubmit,
  isSubmitting,
  submitLabel,
  error,
  footer,
}) {
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-copy">
          <p className="eyebrow">Smart Student Assistant</p>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
        </div>

        <form className="stack-form" onSubmit={onSubmit}>
          {fields.map((field) => (
            <label className="field" key={field.name}>
              <span>{field.label}</span>
              <input
                type={field.type}
                name={field.name}
                placeholder={field.placeholder}
                value={values[field.name]}
                onChange={onChange}
                autoComplete={field.autoComplete}
                required
              />
            </label>
          ))}

          {error ? <p className="error-banner">{error}</p> : null}

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait...' : submitLabel}
          </button>
        </form>

        <div className="auth-footer">{footer}</div>
      </div>
    </div>
  );
}

export default AuthForm;

