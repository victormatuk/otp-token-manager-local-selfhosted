# Contributing to OTP Token Manager

First off, thank you for considering contributing to OTP Token Manager! 🎉

## Code of Conduct

This project adheres to a Code of Conduct. By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the issue
- **Expected vs actual behavior**
- **Screenshots** (if applicable)
- **Environment details** (OS, browser, Python version)
- **Error messages** or console logs

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Clear description** of the feature
- **Use cases** - why is this useful?
- **Proposed implementation** (if you have ideas)
- **Alternatives considered**

### Pull Requests

1. **Fork** the repository
2. **Create a branch** from `main`: `git checkout -b feature/amazing-feature`
3. **Make your changes**
4. **Test thoroughly**
5. **Commit** with clear messages
6. **Push** to your fork
7. **Open a Pull Request**

#### Pull Request Guidelines

- Update documentation for any changed functionality
- Follow existing code style
- Add comments for complex logic
- Test on multiple browsers (if UI changes)
- Keep PRs focused on a single feature/fix

## Development Setup

```bash
# Clone your fork
git clone https://github.com/yourusername/otp-token-manager.git
cd otp-token-manager

# Install dependencies
./install.sh

# Run in development mode
./start.sh
```

## Code Style

### Python
- Follow **PEP 8**
- Use **type hints** where appropriate
- Document functions with docstrings
- Max line length: 100 characters

```python
def get_user_db_path(username: str) -> str:
    """Returns the database path for a specific user.
    
    Args:
        username: The username (lowercase only)
        
    Returns:
        Absolute path to user's encrypted database
    """
    return os.path.join(DATA_DIR, f'{username}_tokens.db')
```

### JavaScript
- Use **modern ES6+** syntax
- Use **const/let** instead of var
- Use **arrow functions** for callbacks
- Add **JSDoc comments** for functions

```javascript
/**
 * Creates a token card element
 * @param {Object} token - Token data
 * @param {string} token.name - Token name
 * @param {string} token.current_otp - Current OTP code
 * @returns {HTMLElement} Token card element
 */
function createTokenCard(token) {
    // Implementation
}
```

### CSS
- Use **CSS variables** for theming
- Follow **BEM naming** convention
- Mobile-first responsive design
- Comment complex selectors

```css
/* Token card component */
.token-card {
    /* Use design tokens */
    padding: var(--space-6);
    border-radius: var(--radius-xl);
}

/* State modifier */
.token-card--warning {
    border-color: var(--color-danger);
}
```

## Testing

### Manual Testing Checklist

- [ ] Login/logout works
- [ ] Add token manually
- [ ] Add token via QR (all 3 methods)
- [ ] Edit token
- [ ] Delete token
- [ ] Search/filter tokens
- [ ] Auto-update toggle
- [ ] Import/export
- [ ] Change password
- [ ] Responsive on mobile
- [ ] Accessible (keyboard navigation)

### Browser Compatibility

Test on:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Commit Messages

Use clear, descriptive commit messages:

```
feat: Add dark mode toggle
fix: Prevent token cards from flickering
docs: Update installation instructions
style: Format code with black
refactor: Extract QR scanner logic
perf: Optimize token rendering
test: Add unit tests for token validation
```

Prefix types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting)
- `refactor`: Code refactoring
- `perf`: Performance improvement
- `test`: Tests
- `chore`: Build/tooling

## Questions?

Feel free to open an issue with the `question` label or start a discussion!

---

Thank you for contributing! 🚀
