/** SAMPLE KIT: pouze spustitelná ukázka adaptéru. Při integraci nahraď skutečnými exporty kitu. */
import type { ButtonHTMLAttributes, InputHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: string;
  size?: string;
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`kit-button ${className}`}
      data-variant={variant}
      data-size={size}
      {...props}
    />
  );
}

export function Input({
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`kit-input ${className}`} {...props} />;
}
