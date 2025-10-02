# Python Programming Assignment
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

print("Fibonacci sequence:")
for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")

# Due date: 2025-10-20
# Subject: Programming
# Tags: programming, python, algorithms
