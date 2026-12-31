import keras
import numpy as np
import scipy
import sklearn
import tensorflow as tf
from keras.wrappers import SKLearnClassifier
from scipy.sparse import csr_matrix, issparse
from sklearn.base import clone
from sklearn.model_selection import cross_val_score
from sklearn.utils import get_tags

from csr_classifier import CSRClassifier


seen = []


class Inspect(keras.layers.Layer):
    def call(self, inputs):
        if tf.executing_eagerly():
            seen.append(isinstance(inputs, tf.SparseTensor))
        return inputs


def build(X, y):
    assert issparse(X) and X.format == "csr"
    inputs = keras.Input(shape=(X.shape[1],), sparse=True)
    layer = keras.layers.Dense(
        y.shape[1], activation="softmax", kernel_initializer="zeros"
    )
    model = keras.Model(inputs, layer(Inspect()(inputs)))
    model.compile(optimizer="sgd", loss="categorical_crossentropy", run_eagerly=True)
    return model


def check():
    print(keras.__version__, tf.__version__, sklearn.__version__, scipy.__version__)
    rows = np.arange(18)
    X = csr_matrix((np.ones(18, dtype="float32"), (rows, rows % 3)), shape=(18, 1000))
    y = np.tile(["red", "green", "blue"], 6)
    original = X.copy()
    try:
        SKLearnClassifier(build).fit(X, y)
    except (TypeError, ValueError) as error:
        assert "sparse" in str(error).lower(), error
        print("Stock validation:", error)
    else:
        raise AssertionError("Recheck whether this workaround is needed")

    options = dict(epochs=1, batch_size=6, shuffle=False, verbose=0)
    base = CSRClassifier(model=build, fit_kwargs=options)
    assert get_tags(base).input_tags.sparse
    est = clone(base).fit(X[:12], y[:12], epochs=2)
    assert len(est.history_.history["loss"]) == 2 and options["epochs"] == 1
    assert len(seen) >= 4 and all(seen), seen
    seen.clear()
    np.testing.assert_array_equal(est.predict(X[12:]), y[12:])
    assert seen and all(seen), seen
    raw = est.decision_function(X[12:].tocsc())
    np.testing.assert_array_equal(est.classes_[raw.argmax(axis=1)], y[12:])
    assert raw.shape == (6, 3) and est.score(X[12:], y[12:]) == 1.0
    for bad in (X[:, :-1], X.copy()):
        if bad.shape == X.shape:
            bad.data[0] = np.nan
        try:
            est.predict(bad)
        except ValueError:
            pass
        else:
            raise AssertionError("invalid prediction input accepted")
    assert est.n_features_in_ == X.shape[1]
    scores = cross_val_score(base, X, y, cv=3, error_score="raise")
    np.testing.assert_array_equal(scores, [1, 1, 1])
    assert (original != X).nnz == 0
    assert seen and all(seen)
    print("Sparse batches, labels, widths, NaN checks, and three folds passed.")


if __name__ == "__main__":
    check()
