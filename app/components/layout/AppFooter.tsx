import { SportSeeIcon } from "../branding/SportSeeLogo";

export function AppFooter() {
  return (
    <footer className="figma-footer">
      <div className="figma-footer-left">@Sportsee Tous droits reserves</div>
      <div className="figma-footer-right">
        <span>Conditions generales</span>
        <span>Contact</span>
        <SportSeeIcon tiny />
      </div>
    </footer>
  );
}
