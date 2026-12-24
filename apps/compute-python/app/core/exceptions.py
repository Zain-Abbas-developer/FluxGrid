class ComputeException(Exception):
    def __init__(
        self,
        message: str,
        code: str = "COMPUTE_ERROR",
        status_code: int = 400,
    ):
        self.message = message
        self.code = code
        self.status_code = status_code
        super().__init__(message)


class UnsupportedComputeType(ComputeException):
    def __init__(self, message: str = "Unsupported compute type."):
        super().__init__(
            message=message,
            code="UNSUPPORTED_COMPUTE_TYPE",
            status_code=422,
        )


class ComputationFailed(ComputeException):
    def __init__(self, message: str = "Computation failed."):
        super().__init__(
            message=message,
            code="COMPUTATION_FAILED",
            status_code=422,
        )


class ComputationTimedOut(ComputeException):
    def __init__(self):
        super().__init__(
            message="Computation exceeded the allowed time limit.",
            code="COMPUTATION_TIMEOUT",
            status_code=504,
        )