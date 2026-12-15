# Issue: tier-no-github

- [no-github-login](no-github-login/brief.md): both e2e tiers start their core from one shared environment that carries an invalid GitHub token, so a program that inherits that environment is refused by GitHub through gh and through git's gh login helper.
