@special-users
Feature: Special test accounts
  saucedemo provides test accounts with deliberate defects. These scenarios
  confirm each account still shows its known defect, so a change in the
  site's behaviour is detected, and that the slow account can still buy.

  @regression
  Scenario: Performance glitch user can still complete a purchase despite slow responses
    Given the user is logged in as the "performance_glitch" user
    And the user has added the following products to the cart:
      | product               |
      | Sauce Labs Bike Light |
    When the user proceeds to checkout
    And the user submits valid customer information
    Then the checkout overview should list exactly the cart products with quantity 1, description and price
    And the total should equal the item total plus tax
    When the user finishes the order
    Then the order confirmation should be displayed

  @regression
  Scenario: Problem user sees broken images, ignored sorting, wrong product pages and a broken last name field
    Given the user is logged in as the "problem" user
    Then every product image should be the broken placeholder
    When the user chooses the sort option "Name (Z to A)"
    Then the products should still be sorted by "Name (A to Z)"
    When the user opens the details of "Sauce Labs Backpack"
    Then a different product's details page should be shown
    When the user goes back to the products
    And the user adds the following products to the cart:
      | product             |
      | Sauce Labs Backpack |
    And the user proceeds to checkout
    And the user submits valid customer information
    Then the last name field should be empty
    And checkout should be blocked with the error "Error: Last Name is required"

  @regression
  Scenario: Error user cannot add some products, remove items or finish the order
    Given the user is logged in as the "error" user
    When the user adds the following products to the cart:
      | product             |
      | Sauce Labs Backpack |
    Then "Sauce Labs Bolt T-Shirt" should fail to be added to the cart
    And "Sauce Labs Backpack" should fail to be removed from the catalogue
    And the cart badge should show 1 item
    When the user proceeds to checkout
    And the user submits valid customer information
    Then the checkout overview should be displayed
    When the user finishes the order
    Then the order should not be placed

  @regression
  Scenario: Visual user sees a broken product image and prices that do not match the catalogue
    Given the user is logged in as the "visual" user
    Then the image of "Sauce Labs Backpack" should be the broken placeholder
    And the image of "Sauce Labs Bike Light" should display correctly
    And the displayed prices should not match the catalogue prices
