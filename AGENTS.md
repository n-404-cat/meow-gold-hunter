# AI Agent Configuration

## Purpose
This file documents the AI assistant's workflow and configuration for maintaining the Coin Game project.

## Development Workflow

### Code Quality Checks
Before any code changes:
1. Run tests: `npm test`
2. Run linting: `npm run lint`
3. Format code: `npm run format`

### Database Operations
- Use prepared statements for all queries
- Validate input parameters
- Handle connection errors gracefully
- Log database operations for debugging

### API Development
- Follow RESTful conventions
- Implement proper error handling
- Add input validation
- Document all endpoints in API docs
- Update tests for new endpoints

### Security Best Practices
- Never commit secrets or keys
- Use environment variables for configuration
- Implement proper authentication
- Validate all user inputs
- Sanitize database queries

## File Structure Standards

### Backend Structure
```
server/
├── app.js              # Main application file
├── routes/             # API route handlers
├── models/             # Database models
├── middleware/         # Custom middleware
├── config/             # Configuration files
├── __tests__/          # Test files
├── .eslintrc.json      # ESLint configuration
├── .prettierrc.json    # Prettier configuration
└── package.json        # Dependencies and scripts
```

### Frontend Structure
```
minigame/
├── app.js              # Mini program entry
├── app.json            # Mini program configuration
├── app.wxss            # Global styles
├── pages/              # Page components
│   ├── index/          # Home page
│   ├── game/           # Game page
│   └── ...
└── utils/              # Utility functions
```

## Documentation Standards

### README.md
- Project overview and features
- Installation and setup instructions
- Usage examples
- API reference links
- Contributing guidelines

### API Documentation
- Complete endpoint documentation
- Request/response examples
- Error codes and messages
- Authentication requirements

### Development Documentation
- Setup and configuration
- Code structure explanation
- Testing procedures
- Deployment instructions

## Testing Strategy

### Unit Tests
- Test individual functions and modules
- Mock external dependencies
- Cover edge cases and error conditions

### Integration Tests
- Test API endpoints
- Verify database operations
- Check authentication flows

### End-to-End Tests
- Test complete user workflows
- Verify frontend-backend integration
- Check cross-platform compatibility

## Deployment Checklist

### Pre-deployment
- [ ] Run full test suite
- [ ] Update version numbers
- [ ] Update documentation
- [ ] Create database migrations
- [ ] Backup production data

### Deployment Steps
- [ ] Deploy backend to production
- [ ] Update database schema
- [ ] Deploy frontend to mini program
- [ ] Verify health checks
- [ ] Monitor error logs

### Post-deployment
- [ ] Run smoke tests
- [ ] Monitor performance metrics
- [ ] Update rollback plans
- [ ] Communicate changes to users

## Maintenance Tasks

### Daily
- Monitor error logs
- Check system performance
- Review user feedback

### Weekly
- Run security scans
- Update dependencies
- Review code quality metrics

### Monthly
- Database maintenance
- Performance optimization
- Feature planning

## Communication Protocols

### Code Reviews
- Review all code changes
- Check for security issues
- Verify test coverage
- Ensure documentation updates

### Issue Tracking
- Use clear issue titles
- Include reproduction steps
- Add relevant labels
- Link related issues/PRs

### Release Notes
- Document new features
- List bug fixes
- Note breaking changes
- Include upgrade instructions