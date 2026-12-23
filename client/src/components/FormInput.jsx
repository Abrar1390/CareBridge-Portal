const FormInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder = '',
  as = 'input',
  rows = 3,
  options = [],
  ...rest
}) => {
  const id = `field-${name}`;

  return (
    <div className="form-group">
      {label && (
        <label className="form-label" htmlFor={id}>
          {label}
          {required && <span style={{ color: 'var(--danger)', marginLeft: 3 }}>*</span>}
        </label>
      )}
      {as === 'textarea' ? (
        <textarea
          id={id}
          name={name}
          className="form-control"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          required={required}
          {...rest}
        />
      ) : as === 'select' ? (
        <select
          id={id}
          name={name}
          className="form-control"
          value={value}
          onChange={onChange}
          required={required}
          {...rest}
        >
          {options.map((opt) => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          className="form-control"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          {...rest}
        />
      )}
      {error && <div className="form-error">{error}</div>}
    </div>
  );
};

export default FormInput;
