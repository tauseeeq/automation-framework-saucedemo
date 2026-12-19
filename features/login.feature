@login
Feature: Login and session
  As a Swag Labs customer
  I want to sign in and out securely
  So that only I can shop with my account

  @smoke @regression
  Scenario: Standard user logs in successfully
    Given the user is on the login page
    When the user logs in as the "standard" user
    Then the products page should be displayed
    And the cart badge should show 0 items

  @regression
  Scenario: Login is rejected with a clear error message
    Given the user is on the login page
    Then each of these login attempts should be rejected with its error message:
      | user       | password | error                                                                     |
      | blank      | blank    | Epic sadface: Username is required                                        |
      | standard   | blank    | Epic sadface: Password is required                                        |
      | blank      | valid    | Epic sadface: Username is required                                        |
      | standard   | invalid  | Epic sadface: Username and password do not match any user in this service |
      | unknown    | valid    | Epic sadface: Username and password do not match any user in this service |
      | locked_out | valid    | Epic sadface: Sorry, this user has been locked out.                       |
    When the user dismisses the error message
    Then no login error should be shown

  @regression
  Scenario: Logging out ends the session
    Given the user is logged in as the "standard" user
    When the user logs out from the side menu
    Then the login page should be displayed with an empty form
    And these pages should require logging in again:
      | path                    |
      | /inventory.html         |
      | /cart.html              |
      | /checkout-step-one.html |
