
import { BriefcaseBusiness } from "lucide-react";

function JDLogo({ light = false }) {
  return (
    <div className={`jd-logo ${light ? "jd-logo-light" : ""}`}>
      <div className="jd-logo-icon">
        JD
        {/* <BriefcaseBusiness size={23} strokeWidth={2.3} /> */}
      </div>

      <div className="jd-logo-text">
        <span>JobDeck</span>
        <small>Discover opportunities. Connect careers.</small>
      </div>
    </div>
  );
}

export default JDLogo;
