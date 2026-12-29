interface LogoProps {
  href?: string
}

/** โลโก้ iBOTNOI แบบแนวนอน กดแล้วกลับหน้าแรก */
export function Logo({ href = '/' }: LogoProps) {
  return (
    <a className="logo" href={href}>
      <img src="/logo.svg" alt="iBOTNOI" width="140" height="34" />
    </a>
  )
}
