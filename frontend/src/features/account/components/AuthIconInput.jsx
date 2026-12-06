import { KeyRound, Mail } from "lucide-react";

const INPUT_ICONS = {
    email: Mail,
    password: KeyRound,
};

function AuthIconInput({ icon, className = "", ...inputProps }) {
    const Icon = INPUT_ICONS[icon];

    return (
        <div className="authentication__input-wrap">
            <Icon className="authentication__input-icon" aria-hidden="true" />
            <input {...inputProps} className={`authentication__input ${className}`.trim()} />
        </div>
    );
}

export default AuthIconInput;
