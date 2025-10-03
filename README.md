# Kreative Digital Backend

🚀 Welcome to the Kreative Digital Backend repository! This server-side code is built with Express and GraphQL, and it provides a robust set of features for managing user accounts and authentication. Below, you'll find an overview of the implemented stories, mutations, data source methods, and other essential components of this backend system.

## Implemented Stories

1. **Create User** ✅
2. **Login User** ✅
3. **User Email Verification** ✅
4. **Forgot Password & Reset Password** ✅
5. **Complete Invite Sign Up** ✅
6. **Logout User** ✅
7. **Update User Profile** ✅
8. **Get User Profile** ✅
9. **Get Email Verification Status** ✅

## Implemented Mutations

1. **createUser**: Create a new user account.
2. **loginUser**: Log in an existing user.
3. **sendEmailVerificationLink**: Send the email verification link and otp.
4. **resendEmailVerificationLink**: Resend the above after previous otp has expired.
5. **sendResetPasswordEmail**: Initiate the password reset process.
6. **resendResetPasswordEmail**: Re-initiate the password reset process.
7. **completeAuth**: Ensure that user is authenticated before performing any sensitive operation.
8. **completeInviteSignUp**: Complete the sign-up process for invited users.
9. **logoutUser**: Log out an existing user.
10. **updateUserProfile**: Update the user profile.

## Implemented Queries

1. **getProfile**: Retrieves the user profile information.
2. **isEmailVerified**: Gets the user's email verification status.

## Implemented Datasource Methods

1. **login**: Handles user login.
2. **createUser**: Handles user creation.
3. **logout**: Handles user logout.
4. **sendEmailVerificationLink**: Handles sending the email verification link and otp.
5. **resendEmailVerificationLink**: Handles resending the email verification link and otp.
6. **verifyEmail**: Handles verifying the email in database.
7. **sendResetPasswordEmail**: Manage the password reset process.
8. **resendResetPasswordEmail**: Redo the above the above after otp has expired.
9. **resetPassword**: Reset the user's password.
10. **completeAuth**: Complete the user authentication process.
11. **completeInviteSignUp**: Finalize the sign-up for invited users.
12. **checkToken**: Check the validity of the verification token.
13. **checkResetToken**: Check the validity of the reset password token.
14. **checkResetPasswordOtp**: Check the validity of the reset password OTP
15. **updateUserProfile**: Manage the user profile update process.
16. **getProfile**: Handles getting the user's email verification status.
17. **isEmailVerified**: Handles getting the user's email verification status.

## Additional Components

- **Input Typings**: All necessary input typings are included to ensure data consistency and validation.
- **Schemas**: GraphQL schemas are provided to define the available queries and mutations.
- **Utility Functions**: Utility functions are implemented to support various operations.
- **Environment Variables**: Configuration is managed with environment variables for security and flexibility.
- **EmailHandler Class**: A new EmailHandler class is introduced to manage all email-related operations.
- **Routes and Route Handlers**: Routes and handlers are included to respond to user actions like visiting email links.

## Development Environment

We have set up Nodemon as a development dependency to make testing and development faster and more convenient.

## How to Clone and Run the Repository

To get started with this repository, follow these steps:

1. Clone the repository to your local machine:

   ```bash
   git clone https://gitlab.com/kreativedigital-new/kreativerock-d-newbackend.git
   ```

2. Change to the project directory:

   ```bash
   cd kreative-digital-backend
   ```

3. Install the project dependencies:

   ```bash
   npm install
   ```

4. Start the development server with Nodemon:
   ```bash
   npm run dev
   ```

Now you have the Kreative Digital Backend up and running on your local machine. You can access it at `http://localhost:4000` (or a different port if configured) and begin building your application with this powerful backend.

If you have any questions or need further assistance, don't hesitate to reach out.

Happy coding! 🎉
