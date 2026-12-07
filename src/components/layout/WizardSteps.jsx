import Icon from "../Icon";
import {WIZARD_STEPS} from "../../pages";


// Progress of the "Create Tournament" wizard.
const WizardSteps = ({current}) => {
    const currentIndex = WIZARD_STEPS.findIndex((step) => step.page === current);

    return (
        <nav aria-label="Tournament creation steps" className="wizard-steps mb-3">
            <ol>
                {WIZARD_STEPS.map((step, index) => {
                    const state = index < currentIndex ? "done" : index === currentIndex ? "current" : "todo";

                    return (
                        <li key={step.page} className={"wizard-step " + state}
                            aria-current={state === "current" ? "step" : undefined}>
                            <span className="wizard-step-marker">
                                {state === "done" ? <Icon name="check-lg"/> : index + 1}
                            </span>
                            <span className="wizard-step-label"><Icon name={step.icon} className="me-1"/>{step.label}</span>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};

export default WizardSteps;
