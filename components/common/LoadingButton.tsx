import React from 'react';
import { Button } from '@/components/ui/Button';

/* ── Types ────────────────────────────────────────────────────────── */
type ButtonVariant = 'primary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface LoadingButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Whether the async operation is in progress. Disables the button and shows spinner. */
  loading?: boolean;
  /** Text displayed while `loading` is true. Falls back to `children` when not set. */
  loadingText?: string;
  /** Button label content */
  children: React.ReactNode;
  /** Visual style variant (mirrors Button's `variant` prop) */
  variant?: ButtonVariant;
  /** Size variant (mirrors Button's `size` prop) */
  size?: ButtonSize;
  /** Icon rendered to the left of the label */
  icon?: React.ReactNode;
  /** Icon rendered to the right of the label */
  iconRight?: React.ReactNode;
  /** Stretch the button to 100% width */
  fullWidth?: boolean;
}

/**
 * Universal reusable loading-aware button.
 *
 * Wraps the existing `Button` component and adds a `loadingText` prop.
 * Use this for ANY async operation (form submit, API call, etc.).
 *
 * Rules:
 * - Navigation-only buttons must NOT use `LoadingButton`.
 * - Only connect `loading` to a real async operation's in-progress state.
 * - Never show loading state unless tied to real completion/failure.
 *
 * @example
 * <LoadingButton
 *   loading={submitting}
 *   loadingText="Saving..."
 *   onClick={handleSubmit}
 * >
 *   Save Changes
 * </LoadingButton>
 */
export function LoadingButton({
  loading = false,
  loadingText,
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  fullWidth = false,
  disabled,
  className,
  ...rest
}: LoadingButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Button
      variant={variant}
      size={size}
      icon={icon}
      iconRight={iconRight}
      loading={loading}
      disabled={isDisabled}
      className={fullWidth ? `w-full ${className ?? ''}` : className}
      {...rest}
    >
      {loading && loadingText ? loadingText : children}
    </Button>
  );
}

