#!/usr/bin/env python3
"""Santa Quest - A festive adventure game."""

import pygame
import sys

# Initialize Pygame
pygame.init()

# Screen settings
WIDTH, HEIGHT = 800, 600
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Santa Quest")

# Colors
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
RED = (255, 0, 0)
GREEN = (0, 255, 0)
BLUE = (0, 0, 255)
YELLOW = (255, 255, 0)

# Clock
clock = pygame.time.Clock()
FPS = 60

# Player settings
player_x = WIDTH // 2
player_y = HEIGHT // 2
player_size = 40
player_speed = 5

# Game state
running = True
game_over = False

font = pygame.font.Font(None, 36)

def draw_text(text, x, y, color=WHITE):
    """Draw text on screen."""
    surf = font.render(text, True, color)
    screen.blit(surf, (x, y))

def main_menu():
    """Show main menu."""
    screen.fill(BLACK)
    draw_text("Santa Quest", WIDTH // 2 - 80, HEIGHT // 2 - 40, RED)
    draw_text("Press SPACE to start", WIDTH // 2 - 100, HEIGHT // 2 + 20)
    draw_text("Use ARROW KEYS to move", WIDTH // 2 - 100, HEIGHT // 2 + 60)
    pygame.display.flip()

def game_loop():
    """Main game loop."""
    global player_x, player_y, running, game_over

    while not game_over:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
                game_over = True
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_SPACE:
                    game_over = True  # Exit menu loop

        # Handle player movement
        keys = pygame.key.get_pressed()
        if keys[pygame.K_LEFT]:
            player_x -= player_speed
        if keys[pygame.K_RIGHT]:
            player_x += player_speed
        if keys[pygame.K_UP]:
            player_y -= player_speed
        if keys[pygame.K_DOWN]:
            player_y += player_speed

        # Keep player on screen
        player_x = max(0, min(WIDTH - player_size, player_x))
        player_y = max(0, min(HEIGHT - player_size, player_y))

        # Draw everything
        screen.fill(BLACK)

        # Draw player (Santa)
        pygame.draw.rect(screen, RED, (player_x, player_y, player_size, player_size))
        # Draw hat
        pygame.draw.rect(screen, WHITE, (player_x + 10, player_y - 20, 20, 20))
        pygame.draw.polygon(screen, WHITE, [
            (player_x + 20, player_y - 20),
            (player_x, player_y - 40),
            (player_x + 40, player_y - 40)
        ])

        # Draw text
        draw_text(f"X: {player_x}, Y: {player_y}", 10, 10, YELLOW)
        draw_text("Avoid the elves!", WIDTH // 2 - 80, HEIGHT - 40, GREEN)

        pygame.display.flip()
        clock.tick(FPS)

def main():
    """Main entry point."""
    main_menu()

    # Wait for space to start
    waiting = True
    while waiting:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                sys.exit()
            if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
                waiting = False

    game_loop()

    pygame.quit()
    sys.exit()

if __name__ == "__main__":
    main()