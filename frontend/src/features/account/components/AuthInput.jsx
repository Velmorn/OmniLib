import { useId } from "react";
import styles from "./AuthInput.module.scss";

const AuthInput = ({ label, id, ...props }) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <div className={styles.root}>
            <label htmlFor={inputId}>{label}</label>
            <input {...props} id={inputId} />
        </div>
    );
};

export default AuthInput;
