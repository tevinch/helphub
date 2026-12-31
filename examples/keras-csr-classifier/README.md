# Fit a Keras classifier on SciPy CSR features

A sparse input layer alone won’t get CSR data through `SKLearnClassifier`. In Keras 3.16.0, scikit-learn validation runs before the model factory and again at prediction time.

[CSRClassifier](csr_classifier.py) is a small subclass for a TensorFlow model that accepts sparse inputs. It requests CSR from `validate_data` on both paths, uses `reset=False` at inference, and sets the sparse estimator tag. The stock wrapper and other estimators keep their original validation.

## Try it

In a fresh Python 3.12 environment, from this directory:

```sh
python -m pip install keras==3.16.0 tensorflow==2.22.1 numpy==2.4.4 scipy==1.18.1 scikit-learn==1.10.0
KERAS_BACKEND=tensorflow python verify.py
```

Here is a small two-class example. Use the same backend when running it.

```python
import keras
import numpy as np
from scipy.sparse import csr_matrix

from csr_classifier import CSRClassifier


def build(X, y):
    x = keras.Input(shape=(X.shape[1],), sparse=True)
    out = keras.layers.Dense(
        y.shape[1], activation="softmax", kernel_initializer="zeros"
    )(x)
    model = keras.Model(x, out)
    model.compile(optimizer="sgd", loss="categorical_crossentropy")
    return model


X = csr_matrix([[1, 0], [0, 1]] * 4, dtype="float32")
y = np.array(["north", "south"] * 4)
est = CSRClassifier(model=build, fit_kwargs={"epochs": 2, "verbose": 0})
est.fit(X[:6], y[:6])
print(est.predict(X[6:]))  # ['north' 'south']
```

The wrapper encodes the target labels as a dense one-hot matrix. Only the features are sparse. In this example the dense output layer still has a weight for each feature and class. Changing the validator won’t make a dense network’s weights sparse.

## What to check when upgrading

The example uses internal wrapper hooks, `_process_target` and `_get_model`, plus `_reverse_process_target` to restore class labels. Check the [wrapper source](https://github.com/keras-team/keras/blob/v3.16.0/keras/src/wrappers/sklearn_wrapper.py) before changing versions. Use a compiled model factory as in the [Keras guide](https://keras.io/api/utils/sklearn_wrappers/). The example covers ordinary single-label classification. For model selection, use accuracy or another scorer based on predicted labels. The decision function returns the full model output, including both columns for two classes.

[verify.py](verify.py) first checks that the stock wrapper rejects CSR. It trains on a three-class fixture, inspects actual TensorFlow sparse batches at the first layer, checks held-out labels and scores on a clone, rejects wrong-width and nonfinite features, and runs three cross-validation folds. It uses no external dataset.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
