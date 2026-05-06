interface SportSeeIconProps {
  tiny?: boolean;
}

export function SportSeeIcon({ tiny = false }: SportSeeIconProps) {
  return (
    <span className={tiny ? "sportsee-icon tiny" : "sportsee-icon"} aria-hidden>
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

interface SportSeeLogoProps {
  ariaLabel?: string;
}

export function SportSeeLogo({ ariaLabel = "SportSee" }: SportSeeLogoProps) {
  return (
    <div className="sportsee-logo" aria-label={ariaLabel}>
      <SportSeeIcon />
      <span className="sportsee-text">SPORTSEE</span>
    </div>
  );
}
