"""For Keras 3.16.0 with TensorFlow and scikit-learn 1.10.0."""

from keras.wrappers import SKLearnClassifier
from sklearn.utils.validation import check_is_fitted, validate_data


class CSRClassifier(SKLearnClassifier):
    """Use a compiled model with a sparse input and one-hot targets."""

    def __sklearn_tags__(self):
        tags = super().__sklearn_tags__()
        tags.input_tags.sparse = True
        return tags

    def __sklearn_clone__(self):
        from sklearn.base import clone

        return type(self)(**clone(self.get_params(deep=False), safe=False))

    def fit(self, X, y, **kwargs):
        X, y = validate_data(self, X, y, accept_sparse="csr")
        y = self._process_target(y, reset=True)
        model = self._get_model(X, y)
        options = dict(self.fit_kwargs or {})
        options.update(kwargs)
        self.history_ = model.fit(X, y, **options)
        self.model_ = model
        return self

    def decision_function(self, X):
        check_is_fitted(self, "model_")
        X = validate_data(self, X, reset=False, accept_sparse="csr")
        return self.model_.predict(X, verbose=0)

    def predict(self, X):
        return self._reverse_process_target(self.decision_function(X))
