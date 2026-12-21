# Contributing to CampusBot

Thank you for your interest in contributing to CampusBot.
Contributions, bug reports, feature requests, and documentation
improvements are welcome.

## Getting Started

1. Fork the repository.
2. Clone your fork.
3. Follow the setup instructions in README.md.
4. Create a new branch for your changes.

## Development

Create a feature branch:

    git checkout -b feature/your-feature

Install dependencies:

    npm ci --prefix backend
    npm ci --prefix frontend

## Testing

Before submitting a pull request, run:

    npm test --prefix backend
    npm run lint --prefix frontend
    npm run build --prefix frontend

Add or update tests when introducing new functionality.

## Pull Request Guidelines

- Keep changes focused and well documented.
- Use meaningful commit messages.
- Describe the problem and proposed solution.
- Include relevant test results.
- Never commit API keys, credentials, or private student data.

## Reporting Issues

Use GitHub Issues to report bugs and suggest improvements.
Security vulnerabilities should be reported privately according
to SECURITY.md.

## License

By contributing, you agree that your contributions will be
distributed under the project's MIT License.
Only contribute code you have the right to share.
