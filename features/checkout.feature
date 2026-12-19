@checkout
Feature: Checkout and order placement
  As a customer with products in my cart
  I want to check out
  So that my order is placed with the correct total

  Background:
    Given the user is logged in as the "standard" user

  @smoke @regression
  Scenario: Successful checkout from cart to order confirmation
    Given the user has added the following products to the cart:
      | product                 |
      | Sauce Labs Backpack     |
      | Sauce Labs Bolt T-Shirt |
    When the user proceeds to checkout
    And the user submits valid customer information
    Then the checkout overview should list exactly the cart products with quantity 1, description and price
    And the overview should show the payment and shipping information
    And the item total should equal the sum of the product prices
    And the tax should be 8% of the item total
    And the total should equal the item total plus tax
    When the user finishes the order
    Then the order confirmation should be displayed
    And the cart badge should show 0 items
    When the user goes back home
    Then the products page should be displayed

  @regression
  Scenario: Customer information is mandatory at checkout
    Given the user has added the following products to the cart:
      | product             |
      | Sauce Labs Backpack |
    When the user proceeds to checkout
    Then submitting the customer information with a missing field should show its error:
      | first name | last name | postal code | error                          |
      | blank      | valid     | valid       | Error: First Name is required  |
      | valid      | blank     | valid       | Error: Last Name is required   |
      | valid      | valid     | blank       | Error: Postal Code is required |
    When the user submits valid customer information
    Then the checkout overview should be displayed
