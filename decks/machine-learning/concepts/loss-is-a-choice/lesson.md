# Choosing a learning objective

**The loss decides which mistakes learning tries hardest to fix. A useful training loss must also give a direction when a prediction is wrong.**

## How it works

A model learns by adjusting numbers called weights. A **loss** assigns a cost to its prediction. Training follows the loss's slope, or gradient, toward lower cost.

Counting only right and wrong gives a flat surface almost everywhere. A small useful change may not change the count. A surrogate loss gives a richer signal: a correct but uncertain prediction can still improve.

Watch where one constant prediction settles for five measured flowers.

![Change the loss for the same five Iris petal lengths. Residuals connect each flower to one fitted line; the distant flower pulls the mean away from the short cluster.](lab:demo)

Squared loss chooses the mean; absolute loss chooses the median. The prediction changes even though the measurements do not.

## What to check

The choice matters. Squared error heavily punishes large numerical errors; absolute error is less sensitive to outliers. Squared error corresponds to a constant-variance Gaussian noise model, while absolute error corresponds to Laplace noise.

For class probabilities, log loss penalizes confident wrong predictions especially strongly. In a multi-class model it pushes the true class's score up and competing scores down.

Training loss is a tool for learning. Choose the final evaluation and decision rule for the real task too; reducing a convenient loss is not automatically a better outcome.

The plot uses petal lengths from Iris rows 0–3 and 100 (or 117), counting from zero. [Iris, R. A. Fisher, UCI](https://archive.ics.uci.edu/dataset/53/iris), CC BY 4.0; values from the scikit-learn copy.
