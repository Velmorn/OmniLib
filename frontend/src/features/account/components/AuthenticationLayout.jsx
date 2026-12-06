import classes from './AuthenticationLayout.module.scss';
import {Outlet} from "react-router";

const AuthenticationLayout = () => {
    return (
        <div className={classes.root}>
            <main className={classes.container}>
                <Outlet/>
            </main>
        </div>
    );
};

export default AuthenticationLayout;
