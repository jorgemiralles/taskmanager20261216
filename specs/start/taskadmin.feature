Feature: Task administration
  As a user of the task manager
  I want to create, view, update and delete tasks
  So that I can keep track of my work

  Each task has a title, a date, a description and a status.

  Scenario: Create a task
    Given I have no tasks
    When I create a task with the following details:
      | title       | Prepare monthly report         |
      | date        | 2026-12-18                     |
      | description | Summarize November's progress  |
      | status      | Pending                        |
    Then my task list contains 1 task
    And the task "Prepare monthly report" has the status "Pending"

  Scenario: View a task
    Given the following task exists:
      | title       | Prepare monthly report         |
      | date        | 2026-12-18                     |
      | description | Summarize November's progress  |
      | status      | Pending                        |
    When I view the task "Prepare monthly report"
    Then I see the following details:
      | title       | Prepare monthly report         |
      | date        | 2026-12-18                     |
      | description | Summarize November's progress  |
      | status      | Pending                        |

  Scenario: Update a task
    Given the following task exists:
      | title       | Prepare monthly report         |
      | date        | 2026-12-18                     |
      | description | Summarize November's progress  |
      | status      | Pending                        |
    When I update the task "Prepare monthly report" with the following details:
      | title       | Prepare quarterly report       |
      | date        | 2026-12-22                     |
      | description | Summarize the fourth quarter   |
      | status      | In Progress                    |
    Then the task "Prepare quarterly report" has the following details:
      | title       | Prepare quarterly report       |
      | date        | 2026-12-22                     |
      | description | Summarize the fourth quarter   |
      | status      | In Progress                    |
    And my task list does not contain "Prepare monthly report"

  Scenario: Delete a task
    Given the following task exists:
      | title       | Prepare monthly report         |
      | date        | 2026-12-18                     |
      | description | Summarize November's progress  |
      | status      | Pending                        |
    When I delete the task "Prepare monthly report"
    Then my task list does not contain "Prepare monthly report"
