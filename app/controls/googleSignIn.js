import React, { Component } from "react";
import PropTypes from "prop-types";
import { StyleSheet, css } from "aphrodite";

let googleScriptPromise = null;

const loadGoogleScript = () => {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    return Promise.resolve();
  }
  if (googleScriptPromise) {
    return googleScriptPromise;
  }
  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector("script[data-google-identity]");
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Google script"))
      );
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.dataset.googleIdentity = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google script"));
    document.head.appendChild(script);
  });
  return googleScriptPromise;
};

export class GoogleSignIn extends Component {
  container = null;
  mounted = false;

  async componentDidMount() {
    this.mounted = true;
    const { clientId, onCredential } = this.props;
    if (!clientId) {
      return;
    }
    try {
      await loadGoogleScript();
      if (!this.mounted || !this.container || !window.google) {
        return;
      }
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: response => {
          if (response && response.credential) {
            onCredential(response.credential);
          }
        }
      });
      window.google.accounts.id.renderButton(this.container, {
        theme: "outline",
        size: "large",
        width: 280,
        text: "continue_with"
      });
    } catch (error) {
      // Script load failure is non-fatal; password auth still works.
      console.error(error);
    }
  }

  componentWillUnmount() {
    this.mounted = false;
  }

  render() {
    const { clientId, label } = this.props;
    if (!clientId) {
      return null;
    }
    return (
      <div className={css(styles.container)}>
        {label && <div className={css(styles.label)}>{label}</div>}
        <div ref={ref => (this.container = ref)} className={css(styles.button)} />
      </div>
    );
  }
}

GoogleSignIn.propTypes = {
  clientId: PropTypes.string,
  label: PropTypes.string,
  onCredential: PropTypes.func.isRequired
};

const styles = StyleSheet.create({
  container: {
    marginTop: "12px",
    textAlign: "center"
  },
  label: {
    fontSize: "0.9em",
    color: "#777",
    marginBottom: "8px"
  },
  button: {
    display: "inline-block",
    minHeight: "40px"
  }
});
