@cart
Feature: Shopping cart
  As a shopper
  I want to add products to my cart and review its contents
  So that I can be sure I am buying the right items at the right price

  Background:
    Given the user is logged in as the "standard" user

  @smoke @regression
  Scenario: Add products and review the cart
    When the user adds the following products to the cart:
      | product                 |
      | Sauce Labs Backpack     |
      | Sauce Labs Bolt T-Shirt |
      | Sauce Labs Onesie       |
    Then the cart badge should show 3 items
    And each added product should show a "Remove" button in the catalogue
    When the user opens the cart
    Then the cart should list exactly the added products with quantity 1, description and catalogue price

  @regression
  Scenario: Remove a product from the cart
    Given the user has added the following products to the cart:
      | product               |
      | Sauce Labs Backpack   |
      | Sauce Labs Bike Light |
    When the user opens the cart
    And the user removes "Sauce Labs Bike Light" from the cart
    Then the cart should list exactly the added products with quantity 1, description and catalogue price
    And the cart badge should show 1 item
    When the user continues shopping
    Then the products page should be displayed
    And "Sauce Labs Bike Light" should show an "Add to cart" button in the catalogue
