import classes from "./AuthButton.module.scss";

const AuthButton = ({ outline, children, className = "", ...others }) => {
    return (
        <button
            {...others}
            className={`${classes.root} ${outline ? classes.outline : ""} ${className}`.trim()}
        >
            {children}
        </button>
    );
};

export default AuthButton;
