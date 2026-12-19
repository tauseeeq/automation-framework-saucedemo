@products
Feature: Product catalogue
  As a logged-in customer
  I want to browse, sort and inspect products
  So that I can find what I want to buy

  Background:
    Given the user is logged in as the "standard" user

  @smoke @regression
  Scenario: The catalogue shows every product with its details
    Then the catalogue should list every product with its name, description, price, image and an "Add to cart" button
    And the products should be sorted by "Name (A to Z)"

  @regression
  Scenario: Products can be sorted by name and price
    Then the sort menu should offer these options:
      | option              |
      | Name (A to Z)       |
      | Name (Z to A)       |
      | Price (low to high) |
      | Price (high to low) |
    And sorting by each option should reorder the products accordingly:
      | option              |
      | Name (Z to A)       |
      | Price (low to high) |
      | Price (high to low) |
      | Name (A to Z)       |

  @regression
  Scenario: The product details page matches the catalogue and can add to cart
    When the user opens the details of "Sauce Labs Backpack"
    Then the details page should show the product's name, description, price and image
    When the user adds the product to the cart from its details page
    Then the details page button should change to "Remove"
    And the cart badge should show 1 item
    When the user goes back to the products
    Then "Sauce Labs Backpack" should show a "Remove" button in the catalogue
