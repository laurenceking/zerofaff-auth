import React, { Component } from "react";
import PropTypes from "prop-types";

import { Dialog, FlatButton, GoogleSignIn, RaisedButton, TextField } from "../controls";

import { getPublicConfig, googleLogin, login } from "../apiCalls";
import { GOOGLE_CLIENT_ID } from "../variables";

export class LoginForm extends Component {
  redirect = null;

  state = {
    loggingIn: false,
    username: "",
    password: "",
    errors: [],
    googleClientId: GOOGLE_CLIENT_ID || ""
  };

  focused = null;

  async componentDidMount() {
    const urlParams = new URLSearchParams(window.location.search);
    this.redirect = urlParams.get("redirect");
console.log("GCID", this.state.googleClientId);
    const { username } = this.props;
    if (username) {
      this.setState({ username });
    }

    if (!this.state.googleClientId) {
      const config = await getPublicConfig();
      if (config && config.googleClientId) {
        this.setState({ googleClientId: config.googleClientId });
      }
    }

    if (this.focused) {
      this.focused.input.focus();
    }
  }

  onNameChange = event => {
    this.setState({ username: event.target.value });
  };

  onPasswordChange = event => {
    this.setState({ password: event.target.value });
  };

  completeLogin = response => {
    const { onRetryActivation } = this.props;
    const { username } = this.state;

    if (response && response.success) {
      window.location = `${__LOGIN__}${this.redirect ? this.redirect : ""}#${
        response.token
      }`;
      return;
    }
    if (response && response.activate) {
      this.setState({ loggingIn: false });
      onRetryActivation(username);
      return;
    }
    if (response && response.messages) {
      this.setState({ loggingIn: false, errors: response.messages });
    } else if (response && response.message) {
      this.setState({ loggingIn: false, errors: [response.message] });
    } else {
      this.setState({ loggingIn: false, errors: ["Unable to log in"] });
    }
  };

  onLogin = async () => {
    const { password, username } = this.state;

    this.setState({ loggingIn: true, errors: [] });
    const response = await login({ username, password });
    this.completeLogin(response);
  };

  onGoogleCredential = async credential => {
    this.setState({ loggingIn: true, errors: [] });
    const response = await googleLogin(credential);
    this.completeLogin(response);
  };

  getLoginButton = () => {
    const { loggingIn } = this.state;

    if (loggingIn) {
      return <RaisedButton key="login" label="Logging In" onClick={() => {}} />;
    }
    return <RaisedButton key="login" label="Login" onClick={this.onLogin} />;
  };

  render() {
    const { showChangePassword, showSignUp } = this.props;
    const { errors, googleClientId, password, username } = this.state;
    return (
      <Dialog
        errors={errors}
        leftButtons={[
          <FlatButton
            key="Change password"
            label="Change password"
            onClick={showChangePassword}
          />,
          <FlatButton key="Sign up" label="Sign up" onClick={showSignUp} />
        ]}
        rightButtons={[this.getLoginButton()]}
        title="Authentication"
      >
        <TextField
          autoComplete="username"
          label="Username or Email"
          name="username"
          value={username}
          onChange={this.onNameChange}
          onSubmit={this.onLogin}
          ref={ref => (this.focused = ref)}
        />
        <br />
        <TextField
          autoComplete="current-password"
          label="Password"
          name="password"
          password={true}
          value={password}
          onChange={this.onPasswordChange}
          onSubmit={this.onLogin}
        />
        <GoogleSignIn
          clientId={googleClientId}
          label="or"
          onCredential={this.onGoogleCredential}
        />
      </Dialog>
    );
  }
}

LoginForm.propTypes = {
  onRetryActivation: PropTypes.func,
  showChangePassword: PropTypes.func,
  showSignUp: PropTypes.func
};
