import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react"
import { cn } from "@/lib/utils"

export type CommonButtonVariant = "primary" | "outline"

type ButtonContentProps = {
  children: ReactNode
  description?: ReactNode
  icon?: ReactNode
  iconPosition?: "start" | "end"
  loading?: boolean
  loadingText?: string
}

type SharedButtonProps = ButtonContentProps & {
  variant?: CommonButtonVariant
  className?: string
  loading?: boolean
  loadingText?: string
}

type CommonButtonProps = SharedButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">

type CommonButtonLinkProps = SharedButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className" | "href"> & {
    href: string
  }

function ButtonContent({
  children,
  description,
  icon,
  iconPosition = "end",
  loading = false,
  loadingText,
}: ButtonContentProps) {
  const loadingLabel = loadingText ?? (typeof children === "string" ? children : "Đang xử lý...")
  const iconElement = icon ? (
    <span className="common-button-icon" aria-hidden="true">
      {icon}
    </span>
  ) : null

  return (
    <span className="common-button-face">
      {iconPosition === "start" && iconElement}
      <span className="common-button-copy">
        <span className="common-button-title">
          {loading
            ? Array.from(loadingLabel).map((character, index) => (
                <span
                  className="common-button-loading-character"
                  key={`${character}-${index}`}
                  style={{ animationDelay: `${index * 65}ms` }}
                  aria-hidden="true"
                >
                  {character}
                </span>
              ))
            : children}
        </span>
        {description ? (
          <span className="common-button-description">{description}</span>
        ) : null}
      </span>
      {iconPosition === "end" && iconElement}
    </span>
  )
}

function buttonClassName(
  variant: CommonButtonVariant,
  className?: string,
) {
  return cn("common-button", `common-button--${variant}`, className)
}

export function CommonButton({
  children,
  description,
  icon,
  iconPosition,
  variant = "primary",
  className,
  loading = false,
  loadingText,
  ...props
}: CommonButtonProps) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      aria-busy={loading || undefined}
      className={buttonClassName(variant, className)}
    >
      <ButtonContent
        description={description}
        icon={icon}
        iconPosition={iconPosition}
        loading={loading}
        loadingText={loadingText}
      >
        {children}
      </ButtonContent>
    </button>
  )
}

export function CommonButtonLink({
  href,
  children,
  description,
  icon,
  iconPosition,
  variant = "primary",
  className,
  loading = false,
  loadingText,
  ...props
}: CommonButtonLinkProps) {
  return (
    <a
      href={href}
      {...props}
      aria-busy={loading || undefined}
      className={buttonClassName(variant, className)}
    >
      <ButtonContent
        description={description}
        icon={icon}
        iconPosition={iconPosition}
        loading={loading}
        loadingText={loadingText}
      >
        {children}
      </ButtonContent>
    </a>
  )
}
