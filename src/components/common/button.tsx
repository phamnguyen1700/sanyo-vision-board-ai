import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react"
import { cn } from "@/lib/utils"
import styles from "./button.module.css"

export type CommonButtonVariant = "primary" | "outline"

type ButtonContentProps = {
  children: ReactNode
  description?: ReactNode
  icon?: ReactNode
  iconPosition?: "start" | "end"
}

type SharedButtonProps = ButtonContentProps & {
  variant?: CommonButtonVariant
  className?: string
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
}: ButtonContentProps) {
  const iconElement = icon ? (
    <span className={styles.icon} aria-hidden="true">
      {icon}
    </span>
  ) : null

  return (
    <span className={cn(styles.face, "common-button-face")}>
      {iconPosition === "start" && iconElement}
      <span className={cn(styles.copy, "common-button-copy")}>
        <span className={cn(styles.title, "common-button-title")}>{children}</span>
        {description ? (
          <span className={styles.description}>{description}</span>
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
  return cn(styles.button, styles[variant], className)
}

export function CommonButton({
  children,
  description,
  icon,
  iconPosition,
  variant = "primary",
  className,
  ...props
}: CommonButtonProps) {
  return (
    <button
      {...props}
      className={buttonClassName(variant, className)}
    >
      <ButtonContent
        description={description}
        icon={icon}
        iconPosition={iconPosition}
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
  ...props
}: CommonButtonLinkProps) {
  return (
    <a
      href={href}
      {...props}
      className={buttonClassName(variant, className)}
    >
      <ButtonContent
        description={description}
        icon={icon}
        iconPosition={iconPosition}
      >
        {children}
      </ButtonContent>
    </a>
  )
}
