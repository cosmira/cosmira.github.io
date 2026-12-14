<?php

use Cosmira\Soda\Config\Soda;
use Cosmira\Soda\Rules\Complexity\NoAssignmentInCondition;
use Cosmira\Soda\Rules\Complexity\NoIdenticalBranches;
use Cosmira\Soda\Rules\Complexity\NoReturnInFinally;

return Soda::configure()
    ->withPaths(['src/'])
    ->with([
        new NoReturnInFinally,
        new NoAssignmentInCondition,
        new NoIdenticalBranches,
    ]);
